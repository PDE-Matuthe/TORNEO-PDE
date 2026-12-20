'use server'

import { revalidatePath } from 'next/cache'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { isAdminUser } from '@/lib/local-db/auth-constants'
import {
  MAX_EQUIPOS_TORNEO,
  MAX_SUPLENTES,
  TITULARES_OBLIGATORIOS,
} from '@/lib/inscripciones-constants'

export type RolJuego = 'TOP' | 'JUNGLE' | 'MID' | 'ADC' | 'SUPPORT' | 'FILL'

export interface InscripcionActionState {
  error?: string
  success?: string
}

const VALID_ROLES: RolJuego[] = ['TOP', 'JUNGLE', 'MID', 'ADC', 'SUPPORT', 'FILL']

function parseRol(raw: FormDataEntryValue | null, fallback: RolJuego): RolJuego {
  const val = String(raw || '').toUpperCase() as RolJuego
  return VALID_ROLES.includes(val) ? val : fallback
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
  const nombreEquipo = String(formData.get('nombre_equipo') || '').trim()
  const siglas = String(formData.get('siglas') || '').trim().toUpperCase().slice(0, 6)
  const logoUrl = String(formData.get('logo_url') || '').trim() || null
  const contactoDiscord = String(formData.get('contacto_discord') || '').trim() || null

  if (!torneoId) {
    return { error: 'No hay un torneo activo disponible para inscripción.' }
  }

  if (nombreEquipo.length < 3) {
    return { error: 'El nombre del equipo debe tener al menos 3 caracteres.' }
  }

  if (siglas.length < 2) {
    return { error: 'Las siglas deben tener entre 2 y 6 caracteres.' }
  }

  const titulares: Array<{ nombre_invocador: string; rol_juego: RolJuego; orden: number }> = []
  const defaultRoles: RolJuego[] = ['TOP', 'JUNGLE', 'MID', 'ADC', 'SUPPORT']

  for (let i = 1; i <= TITULARES_OBLIGATORIOS; i++) {
    const nombre = String(formData.get(`titular_${i}_nombre`) || '').trim()
    const rol = parseRol(formData.get(`titular_${i}_rol`), defaultRoles[i - 1])
    if (nombre.length < 2) {
      return {
        error: `Falta el Riot ID / nombre del titular #${i}. Los 5 titulares son obligatorios.`,
      }
    }
    titulares.push({ nombre_invocador: nombre, rol_juego: rol, orden: i })
  }

  const suplentes: Array<{ nombre_invocador: string; rol_juego: RolJuego; orden: number }> = []
  for (let i = 1; i <= MAX_SUPLENTES; i++) {
    const nombre = String(formData.get(`suplente_${i}_nombre`) || '').trim()
    if (!nombre) continue
    if (nombre.length < 2) {
      return { error: `El nombre del suplente #${i} es demasiado corto.` }
    }
    const rol = parseRol(formData.get(`suplente_${i}_rol`), 'FILL')
    suplentes.push({ nombre_invocador: nombre, rol_juego: rol, orden: TITULARES_OBLIGATORIOS + i })
  }

  // Verificar si ya existe una inscripción de este capitán para este torneo
  const { data: existente } = await supabase
    .from('inscripciones')
    .select('id, estado')
    .eq('torneo_id', torneoId)
    .eq('capitan_user_id', user.id)
    .maybeSingle()

  if (existente?.estado === 'APROBADO') {
    return { error: 'Tu equipo ya fue aprobado. Contacta a un admin para cambios en el roster.' }
  }

  let inscripcionId: string

  if (existente?.id) {
    const { error: updErr } = await supabase
      .from('inscripciones')
      .update({
        nombre_equipo: nombreEquipo,
        siglas,
        logo_url: logoUrl,
        contacto_discord: contactoDiscord,
        estado: 'PENDIENTE',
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
        contacto_discord: contactoDiscord,
        estado: 'PENDIENTE',
      })
      .select('id')
      .single()

    if (insErr || !created) {
      return { error: `No se pudo enviar la inscripción: ${insErr?.message || 'Error desconocido'}` }
    }

    inscripcionId = created.id
  }

  const jugadoresPayload = [
    ...titulares.map((j) => ({
      inscripcion_id: inscripcionId,
      nombre_invocador: j.nombre_invocador,
      rol_juego: j.rol_juego,
      tipo_rol: 'TITULAR' as const,
      orden: j.orden,
    })),
    ...suplentes.map((j) => ({
      inscripcion_id: inscripcionId,
      nombre_invocador: j.nombre_invocador,
      rol_juego: j.rol_juego,
      tipo_rol: 'SUPLENTE' as const,
      orden: j.orden,
    })),
  ]

  const { error: jugErr } = await supabase.from('inscripcion_jugadores').insert(jugadoresPayload)
  if (jugErr) {
    return { error: `Inscripción guardada, pero falló al guardar los jugadores: ${jugErr.message}` }
  }

  revalidatePath('/inscripcion')
  revalidatePath('/admin/inscripciones')
  return {
    success:
      '¡Inscripción enviada! Queda en estado PENDIENTE hasta que un administrador la apruebe.',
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

  const { data: insc, error: fetchErr } = await supabase
    .from('inscripciones')
    .select('*, inscripcion_jugadores(*)')
    .eq('id', inscripcionId)
    .single()

  if (fetchErr || !insc) {
    return { error: 'Inscripción no encontrada.' }
  }

  if (insc.estado === 'APROBADO') {
    return { error: 'Esta inscripción ya estaba aprobada.' }
  }

  // Verificar cupo máximo de 32 equipos aprobados en el torneo
  const { count } = await supabase
    .from('inscripciones')
    .select('id', { count: 'exact', head: true })
    .eq('torneo_id', insc.torneo_id)
    .eq('estado', 'APROBADO')

  if ((count ?? 0) >= MAX_EQUIPOS_TORNEO) {
    return { error: `El torneo ya alcanzó el cupo máximo de ${MAX_EQUIPOS_TORNEO} equipos aprobados.` }
  }

  // Crear o reutilizar el equipo en la tabla equipos
  let equipoId: string | null = insc.equipo_id ?? null

  if (!equipoId) {
    const { data: existingTeam } = await supabase
      .from('equipos')
      .select('id')
      .ilike('nombre', insc.nombre_equipo)
      .maybeSingle()

    if (existingTeam) {
      equipoId = existingTeam.id
    } else {
      const { data: newTeam, error: teamErr } = await supabase
        .from('equipos')
        .insert({
          nombre: insc.nombre_equipo,
          siglas: insc.siglas,
          logo_url: insc.logo_url,
        })
        .select('id')
        .single()

      if (teamErr || !newTeam) {
        return { error: `No se pudo crear el equipo: ${teamErr?.message || 'Error'}` }
      }
      equipoId = newTeam.id
    }
  }

  // Vincular equipo al torneo
  await supabase.from('torneo_equipos').upsert(
    {
      torneo_id: insc.torneo_id,
      equipo_id: equipoId,
    },
    { onConflict: 'torneo_id,equipo_id' }
  )

  // Insertar jugadores del roster
  const jugadores = Array.isArray(insc.inscripcion_jugadores)
    ? insc.inscripcion_jugadores
    : []

  if (jugadores.length > 0) {
    const payload = jugadores.map((j: { nombre_invocador: string; rol_juego: RolJuego; tipo_rol: 'TITULAR' | 'SUPLENTE' }) => ({
      nombre_invocador: j.nombre_invocador,
      rol_juego: j.rol_juego,
      tipo_rol: j.tipo_rol,
      equipo_id: equipoId,
    }))
    await supabase.from('jugadores').insert(payload)
  }

  // Marcar inscripción como aprobada
  const { error: updErr } = await supabase
    .from('inscripciones')
    .update({
      estado: 'APROBADO',
      equipo_id: equipoId,
      notas_admin: null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', inscripcionId)

  if (updErr) {
    return { error: `Error al marcar como aprobada: ${updErr.message}` }
  }

  revalidatePath('/admin/inscripciones')
  revalidatePath('/inscripcion')
  revalidatePath('/equipos')
  revalidatePath('/admin/equipos')
  return { success: `Equipo "${insc.nombre_equipo}" aprobado e inscripto en el torneo.` }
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
