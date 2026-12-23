'use server'

import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { isAdminUser } from '@/lib/local-db/auth-constants'
import {
  buildRiotId,
  DEFAULT_STARTER_ROLES,
  MAX_SIGLAS_LEN,
  MAX_SUPLENTES,
  MIN_SIGLAS_LEN,
  ROLE_OPTIONS,
  sanitizeRiotText,
  TITULARES_OBLIGATORIOS,
  type RolJuego,
} from '@/lib/inscripciones-constants'
import {
  createMercadoPagoPaymentForInscripcion,
  isMercadoPagoConfigured,
} from '@/lib/services/mercadopago'
import { approveInscripcionRecord } from '@/lib/inscripciones-approve'

export type { RolJuego }

export interface InscripcionActionState {
  error?: string
  success?: string
  pendingPayment?: boolean
}

function parseRol(raw: FormDataEntryValue | null, fallback: RolJuego): RolJuego {
  const val = String(raw || '').toUpperCase() as RolJuego
  return ROLE_OPTIONS.includes(val) ? val : fallback
}

async function resolveOriginFromHeaders(): Promise<string | undefined> {
  const h = await headers()
  const host = h.get('x-forwarded-host') || h.get('host')
  if (!host) return undefined
  const proto = h.get('x-forwarded-proto') || (host.includes('localhost') ? 'http' : 'https')
  return `${proto}://${host}`
}

export async function submitInscripcionAction(
  _prevState: InscripcionActionState,
  formData: FormData
): Promise<InscripcionActionState> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) {
    return { error: 'Base de datos no configurada.' }
  }

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Debes iniciar sesión para inscribir a tu equipo.' }
  }

  const torneoId = String(formData.get('torneo_id') || '').trim()
  const nombreEquipo = sanitizeRiotText(String(formData.get('nombre_equipo') || ''))
  const siglas = sanitizeRiotText(String(formData.get('siglas') || ''))
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
  const logoUrl = String(formData.get('logo_url') || '').trim() || null
  const paisProvincia = sanitizeRiotText(String(formData.get('pais_provincia') || ''))
  const capitanNombre = sanitizeRiotText(String(formData.get('capitan_nombre') || ''))
  const contactoDiscord = sanitizeRiotText(String(formData.get('contacto_discord') || ''))
  const contactoAdicional = sanitizeRiotText(String(formData.get('contacto_adicional') || ''))

  if (!torneoId) {
    return { error: 'No hay un torneo activo disponible para inscripción.' }
  }

  const { data: torneo } = await supabase
    .from('torneos')
    .select('id, nombre, precio_inscripcion, inscripciones_abiertas')
    .eq('id', torneoId)
    .maybeSingle()

  if (!torneo) {
    return { error: 'Torneo no encontrado.' }
  }

  if (torneo.inscripciones_abiertas === false) {
    return { error: 'Las inscripciones para este torneo están cerradas actualmente.' }
  }

  if (nombreEquipo.length < 2) {
    return { error: 'El nombre del equipo debe tener al menos 2 caracteres.' }
  }

  if (siglas.length < MIN_SIGLAS_LEN || siglas.length > MAX_SIGLAS_LEN) {
    return {
      error: `La abreviación/siglas debe tener entre ${MIN_SIGLAS_LEN} y ${MAX_SIGLAS_LEN} letras o números.`,
    }
  }

  if (paisProvincia.length < 2) {
    return { error: 'Indicá el país y provincia del equipo.' }
  }

  if (capitanNombre.length < 3) {
    return { error: 'Indicá el nombre y apellido del capitán.' }
  }

  if (contactoDiscord.length < 2) {
    return { error: 'Indicá el usuario de Discord del capitán.' }
  }

  if (contactoAdicional.length < 4) {
    return { error: 'Indicá un contacto adicional (WhatsApp, Instagram o teléfono).' }
  }

  if (
    logoUrl &&
    !logoUrl.startsWith('https://') &&
    !logoUrl.startsWith('http://') &&
    !logoUrl.startsWith('/')
  ) {
    return { error: 'La URL del logo debe comenzar con https:// o http://.' }
  }

  interface ParsedJugador {
    nombre_invocador: string
    riot_id_normalizado: string
    rol_juego: RolJuego
    tipo_rol: 'TITULAR' | 'SUPLENTE'
    rango_actual: string
    orden: number
  }

  const roster: ParsedJugador[] = []
  const seenLocal = new Set<string>()

  // 5 titulares obligatorios
  for (let i = 1; i <= TITULARES_OBLIGATORIOS; i++) {
    const gameName = String(formData.get(`titular_${i}_game`) || '')
    const tag = String(formData.get(`titular_${i}_tag`) || '')
    const parsed = buildRiotId(gameName, tag)
    if (!parsed.valid) {
      return {
        error: `Titular #${i}: completá tanto el Nick de LoL como el #TAG (sin espacios, 2 a 6 caracteres).`,
      }
    }
    if (seenLocal.has(parsed.normalized)) {
      return {
        error: `El jugador ${parsed.display} está repetido dentro de tu propio equipo.`,
      }
    }
    seenLocal.add(parsed.normalized)

    const rol = parseRol(formData.get(`titular_${i}_rol`), DEFAULT_STARTER_ROLES[i - 1])
    const rango = sanitizeRiotText(String(formData.get(`titular_${i}_rango`) || 'Unranked')) || 'Unranked'

    roster.push({
      nombre_invocador: parsed.display,
      riot_id_normalizado: parsed.normalized,
      rol_juego: rol,
      tipo_rol: 'TITULAR',
      rango_actual: rango,
      orden: i,
    })
  }

  // Hasta 2 suplentes opcionales
  for (let i = 1; i <= MAX_SUPLENTES; i++) {
    const gameNameRaw = sanitizeRiotText(String(formData.get(`suplente_${i}_game`) || ''))
    const tagRaw = sanitizeRiotText(String(formData.get(`suplente_${i}_tag`) || ''))
    if (!gameNameRaw && !tagRaw) continue

    const parsed = buildRiotId(gameNameRaw, tagRaw)
    if (!parsed.valid) {
      return {
        error: `Suplente #${i}: si agregás un suplente, completá Nick y #TAG válidos (o dejá ambos vacíos).`,
      }
    }
    if (seenLocal.has(parsed.normalized)) {
      return {
        error: `El jugador ${parsed.display} está repetido dentro de tu propio equipo.`,
      }
    }
    seenLocal.add(parsed.normalized)

    const rol = parseRol(formData.get(`suplente_${i}_rol`), 'FILL')
    const rango = sanitizeRiotText(String(formData.get(`suplente_${i}_rango`) || 'Unranked')) || 'Unranked'

    roster.push({
      nombre_invocador: parsed.display,
      riot_id_normalizado: parsed.normalized,
      rol_juego: rol,
      tipo_rol: 'SUPLENTE',
      rango_actual: rango,
      orden: TITULARES_OBLIGATORIOS + i,
    })
  }

  // Verificar si este capitán ya tiene inscripción en el torneo
  const { data: existente } = await supabase
    .from('inscripciones')
    .select('id, estado')
    .eq('torneo_id', torneoId)
    .eq('capitan_user_id', user.id)
    .maybeSingle()

  if (existente?.estado === 'APROBADO') {
    return {
      error: 'Tu equipo ya fue aprobado. Contacta a un admin para cambios en el roster.',
    }
  }

  // Validación anti-duplicados entre otros equipos del mismo torneo (solo si no son RECHAZADO)
  const { data: otrasInsc } = await supabase
    .from('inscripciones')
    .select('id, nombre_equipo, siglas, estado, inscripcion_jugadores(riot_id_normalizado, nombre_invocador)')
    .eq('torneo_id', torneoId)
    .neq('estado', 'RECHAZADO')

  for (const otra of otrasInsc ?? []) {
    if (existente && otra.id === existente.id) continue
    if (otra.nombre_equipo.trim().toLowerCase() === nombreEquipo.toLowerCase()) {
      return { error: `Ya existe un equipo inscripto con el nombre "${otra.nombre_equipo}".` }
    }
    if (otra.siglas.trim().toUpperCase() === siglas) {
      return { error: `Las siglas "${siglas}" ya están en uso por "${otra.nombre_equipo}".` }
    }
    const otrosJug = Array.isArray(otra.inscripcion_jugadores)
      ? otra.inscripcion_jugadores
      : []
    for (const j of otrosJug) {
      if (j.riot_id_normalizado && seenLocal.has(j.riot_id_normalizado)) {
        return {
          error: `El jugador ${j.nombre_invocador} ya está inscripto en el equipo "${otra.nombre_equipo}".`,
        }
      }
    }
  }

  const precio = Number(torneo.precio_inscripcion ?? 0)
  const mpReady = precio > 0 && isMercadoPagoConfigured()
  const initialEstado = mpReady ? 'PENDIENTE_PAGO' : 'PENDIENTE'

  let inscripcionId: string

  if (existente?.id) {
    const { error: updErr } = await supabase
      .from('inscripciones')
      .update({
        nombre_equipo: nombreEquipo,
        siglas,
        logo_url: logoUrl,
        pais_provincia: paisProvincia,
        capitan_nombre: capitanNombre,
        contacto_discord: contactoDiscord,
        contacto_adicional: contactoAdicional,
        monto_pago: precio > 0 ? precio : null,
        estado: initialEstado,
        notas_admin: null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', existente.id)

    if (updErr) {
      return { error: `No se pudo actualizar la inscripción: ${updErr.message}` }
    }

    await supabase.from('inscripcion_jugadores').delete().eq('inscripcion_id', existente.id)
    inscripcionId = existente.id
  } else {
    const { data: created, error: insErr } = await supabase
      .from('inscripciones')
      .insert({
        torneo_id: torneoId,
        capitan_user_id: user.id,
        nombre_equipo: nombreEquipo,
        siglas,
        logo_url: logoUrl,
        pais_provincia: paisProvincia,
        capitan_nombre: capitanNombre,
        contacto_discord: contactoDiscord,
        contacto_adicional: contactoAdicional,
        metodo_pago: 'MERCADO_PAGO',
        monto_pago: precio > 0 ? precio : null,
        estado: initialEstado,
      })
      .select('id')
      .single()

    if (insErr || !created) {
      return {
        error: `No se pudo guardar la inscripción: ${insErr?.message || 'Error desconocido'}`,
      }
    }

    inscripcionId = created.id
  }

  const { error: jugErr } = await supabase.from('inscripcion_jugadores').insert(
    roster.map((j) => ({
      inscripcion_id: inscripcionId,
      nombre_invocador: j.nombre_invocador,
      riot_id_normalizado: j.riot_id_normalizado,
      rol_juego: j.rol_juego,
      tipo_rol: j.tipo_rol,
      rango_actual: j.rango_actual,
      orden: j.orden,
    }))
  )

  if (jugErr) {
    return {
      error: `Inscripción guardada, pero falló al guardar los jugadores: ${jugErr.message}`,
    }
  }

  // Si hay precio > 0 y Mercado Pago configurado, generar orden QR + Checkout Pro
  if (mpReady) {
    try {
      const origin = await resolveOriginFromHeaders()
      const mp = await createMercadoPagoPaymentForInscripcion({
        inscripcionId,
        torneoNombre: torneo.nombre,
        equipoNombre: nombreEquipo,
        siglas,
        email: user.email || 'capitan@punilladeers.com',
        amountARS: precio,
        origin,
      })

      await supabase
        .from('inscripciones')
        .update({
          mp_preference_id: mp.preferenceId,
          mp_init_point: mp.initPoint,
          mp_qr_data: mp.qrData,
          estado: 'PENDIENTE_PAGO',
          updated_at: new Date().toISOString(),
        })
        .eq('id', inscripcionId)

      revalidatePath('/inscripcion')
      revalidatePath('/admin/inscripciones')
      return {
        pendingPayment: true,
        success:
          '¡Equipo pre-inscripto! Escaneá el QR de Mercado Pago (o usá el botón) para confirmar tu cupo automáticamente.',
      }
    } catch (err) {
      console.error('Error Mercado Pago:', err)
      await supabase
        .from('inscripciones')
        .update({ estado: 'PENDIENTE' })
        .eq('id', inscripcionId)

      revalidatePath('/inscripcion')
      revalidatePath('/admin/inscripciones')
      return {
        error: `Datos guardados, pero no se pudo generar el QR de Mercado Pago: ${
          err instanceof Error ? err.message : 'Error de API'
        }`,
      }
    }
  }

  revalidatePath('/inscripcion')
  revalidatePath('/admin/inscripciones')
  return {
    success:
      precio > 0
        ? '¡Inscripción guardada! Quedó PENDIENTE hasta que el admin active las credenciales de Mercado Pago o la apruebe manualmente.'
        : '¡Inscripción enviada! Queda en estado PENDIENTE hasta que un administrador la apruebe.',
  }
}

export async function regenerarPagoInscripcionAction(
  inscripcionId: string
): Promise<InscripcionActionState> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return { error: 'Base de datos no configurada.' }

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Debes iniciar sesión.' }

  if (!isMercadoPagoConfigured()) {
    return { error: 'Mercado Pago aún no está configurado en el servidor.' }
  }

  const { data: insc } = await supabase
    .from('inscripciones')
    .select('id, torneo_id, capitan_user_id, nombre_equipo, siglas, estado')
    .eq('id', inscripcionId)
    .single()

  if (!insc || insc.capitan_user_id !== user.id) {
    return { error: 'Inscripción no encontrada.' }
  }

  if (insc.estado === 'APROBADO') {
    return { error: 'Esta inscripción ya está aprobada.' }
  }

  const { data: torneo } = await supabase
    .from('torneos')
    .select('nombre, precio_inscripcion')
    .eq('id', insc.torneo_id)
    .single()

  const precio = Number(torneo?.precio_inscripcion ?? 0)
  if (precio <= 0) {
    return { error: 'Este torneo no tiene precio de inscripción configurado.' }
  }

  try {
    const origin = await resolveOriginFromHeaders()
    const mp = await createMercadoPagoPaymentForInscripcion({
      inscripcionId: insc.id,
      torneoNombre: torneo?.nombre || 'Torneo PDE',
      equipoNombre: insc.nombre_equipo,
      siglas: insc.siglas,
      email: user.email || 'capitan@punilladeers.com',
      amountARS: precio,
      origin,
    })

    await supabase
      .from('inscripciones')
      .update({
        mp_preference_id: mp.preferenceId,
        mp_init_point: mp.initPoint,
        mp_qr_data: mp.qrData,
        monto_pago: precio,
        estado: 'PENDIENTE_PAGO',
        updated_at: new Date().toISOString(),
      })
      .eq('id', insc.id)

    revalidatePath('/inscripcion')
    return { pendingPayment: true, success: 'QR de pago actualizado.' }
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'No se pudo regenerar el QR.',
    }
  }
}

export async function aprobarInscripcionAction(
  inscripcionId: string
): Promise<InscripcionActionState> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return { error: 'Base de datos no configurada.' }

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || !isAdminUser(user)) {
    return { error: 'Solo los administradores pueden aprobar inscripciones.' }
  }

  const res = await approveInscripcionRecord(supabase, inscripcionId)
  if (!res.ok) {
    return { error: res.error || 'No se pudo aprobar la inscripción.' }
  }

  revalidatePath('/admin/inscripciones')
  revalidatePath('/inscripcion')
  revalidatePath('/equipos')
  revalidatePath('/admin/equipos')
  return {
    success: res.alreadyApproved
      ? `El equipo "${res.nombreEquipo}" ya estaba aprobado.`
      : `Equipo "${res.nombreEquipo}" aprobado e inscripto en el torneo.`,
  }
}

export async function rechazarInscripcionAction(
  inscripcionId: string,
  notasAdmin?: string
): Promise<InscripcionActionState> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return { error: 'Base de datos no configurada.' }

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || !isAdminUser(user)) {
    return { error: 'Solo los administradores pueden rechazar inscripciones.' }
  }

  const { error } = await supabase
    .from('inscripciones')
    .update({
      estado: 'RECHAZADO',
      notas_admin: notasAdmin?.trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', inscripcionId)

  if (error) {
    return { error: `Error al rechazar la inscripción: ${error.message}` }
  }

  revalidatePath('/admin/inscripciones')
  revalidatePath('/inscripcion')
  return { success: 'Inscripción marcada como rechazada.' }
}
