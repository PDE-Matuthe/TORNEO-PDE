import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database, RolJuego } from '@/types/database'
import { MAX_EQUIPOS_TORNEO } from '@/lib/inscripciones-constants'

export interface ApproveResult {
  ok: boolean
  error?: string
  equipoId?: string
  nombreEquipo?: string
  alreadyApproved?: boolean
}

/**
 * Lógica atómica compartida para aprobar una inscripción (usada tanto por el
 * webhook automático de Mercado Pago como por el botón manual del panel Admin).
 */
export async function approveInscripcionRecord(
  supabase: SupabaseClient<Database>,
  inscripcionId: string,
  paymentMeta?: {
    mpPaymentId?: string
    montoPago?: number
    pagadoAt?: string
  }
): Promise<ApproveResult> {
  const { data: insc, error: fetchErr } = await supabase
    .from('inscripciones')
    .select('*, inscripcion_jugadores(*)')
    .eq('id', inscripcionId)
    .single()

  if (fetchErr || !insc) {
    return { ok: false, error: 'Inscripción no encontrada.' }
  }

  if (insc.estado === 'APROBADO') {
    return {
      ok: true,
      alreadyApproved: true,
      equipoId: insc.equipo_id ?? undefined,
      nombreEquipo: insc.nombre_equipo,
    }
  }

  // Verificar cupo máximo de 32 equipos aprobados en el torneo
  const { count } = await supabase
    .from('inscripciones')
    .select('id', { count: 'exact', head: true })
    .eq('torneo_id', insc.torneo_id)
    .eq('estado', 'APROBADO')

  if ((count ?? 0) >= MAX_EQUIPOS_TORNEO) {
    return {
      ok: false,
      error: `El torneo ya alcanzó el cupo máximo de ${MAX_EQUIPOS_TORNEO} equipos aprobados.`,
    }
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
        return {
          ok: false,
          error: `No se pudo crear el equipo: ${teamErr?.message || 'Error'}`,
        }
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

  // Insertar jugadores del roster (si aún no fueron creados para este equipo)
  const jugadores = Array.isArray(insc.inscripcion_jugadores)
    ? insc.inscripcion_jugadores
    : []

  if (jugadores.length > 0) {
    const { count: existingPlayers } = await supabase
      .from('jugadores')
      .select('id', { count: 'exact', head: true })
      .eq('equipo_id', equipoId)

    if ((existingPlayers ?? 0) === 0) {
      const payload = jugadores.map(
        (j: {
          nombre_invocador: string
          rol_juego: RolJuego
          tipo_rol: 'TITULAR' | 'SUPLENTE'
          rango_actual?: string | null
        }) => ({
          nombre_invocador: j.nombre_invocador,
          rol_juego: j.rol_juego,
          tipo_rol: j.tipo_rol,
          rango_actual: j.rango_actual ?? null,
          equipo_id: equipoId,
        })
      )
      await supabase.from('jugadores').insert(payload)
    }
  }

  // Marcar inscripción como aprobada y registrar datos del pago
  const { error: updErr } = await supabase
    .from('inscripciones')
    .update({
      estado: 'APROBADO',
      equipo_id: equipoId,
      notas_admin: null,
      ...(paymentMeta?.mpPaymentId ? { mp_payment_id: paymentMeta.mpPaymentId } : {}),
      ...(typeof paymentMeta?.montoPago === 'number'
        ? { monto_pago: paymentMeta.montoPago }
        : {}),
      ...(paymentMeta?.pagadoAt ? { pagado_at: paymentMeta.pagadoAt } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq('id', inscripcionId)

  if (updErr) {
    return { ok: false, error: `Error al marcar como aprobada: ${updErr.message}` }
  }

  return {
    ok: true,
    equipoId,
    nombreEquipo: insc.nombre_equipo,
  }
}
