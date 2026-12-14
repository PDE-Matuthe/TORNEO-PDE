'use server'

import { redirect } from 'next/navigation'
import { requireAdmin, revalidateTorneoPages } from '@/actions/_helpers'
import { importMatchStats } from '@/lib/services/riot'
import type { FaseTorneo, PartidaEstado, RolJuego } from '@/types/database'

const SIGUIENTE_FASE: Record<FaseTorneo, FaseTorneo | null> = {
  Dieciseisavos: 'Octavos',
  Octavos: 'Cuartos',
  Cuartos: 'Semifinal',
  Semifinal: 'Final',
  Final: null,
}

async function procesarAvanceBracket(
  supabase: Awaited<ReturnType<typeof requireAdmin>>['supabase'],
  partidaId: string,
  ganadorId: string
) {
  const { data: partida } = await supabase
    .from('partidas')
    .select('torneo_id, fase_torneo, posicion_bracket, fecha_partida')
    .eq('id', partidaId)
    .maybeSingle()

  if (!partida || !partida.posicion_bracket) return

  const siguienteFase = SIGUIENTE_FASE[partida.fase_torneo]
  if (!siguienteFase) return

  const siguientePosicion = Math.ceil(partida.posicion_bracket / 2)
  const esImpar = partida.posicion_bracket % 2 !== 0

  const { data: siguientePartida } = await supabase
    .from('partidas')
    .select('id')
    .eq('torneo_id', partida.torneo_id)
    .eq('fase_torneo', siguienteFase)
    .eq('posicion_bracket', siguientePosicion)
    .maybeSingle()

  const sideUpdate = esImpar
    ? { equipo_azul_id: ganadorId }
    : { equipo_rojo_id: ganadorId }

  if (siguientePartida) {
    await supabase.from('partidas').update(sideUpdate).eq('id', siguientePartida.id)
  } else {
    const fechaEstimada = new Date(partida.fecha_partida)
    fechaEstimada.setDate(fechaEstimada.getDate() + 7)

    await supabase.from('partidas').insert({
      torneo_id: partida.torneo_id,
      fase_torneo: siguienteFase,
      posicion_bracket: siguientePosicion,
      estado: 'PROGRAMADO',
      fecha_partida: fechaEstimada.toISOString(),
      ...sideUpdate,
    })
  }
}

export interface PartidaFormState {
  error?: string
}

export async function createPartidaAction(
  _prevState: PartidaFormState,
  formData: FormData
): Promise<PartidaFormState> {
  try {
    const { supabase } = await requireAdmin()
    const torneo_id = String(formData.get('torneo_id') || '').trim()
    const equipo_azul_id = String(formData.get('equipo_azul') || '').trim() || null
    const equipo_rojo_id = String(formData.get('equipo_rojo') || '').trim() || null
    const fechaRaw = String(formData.get('fecha_partida') || '').trim()
    const fase_torneo = String(formData.get('fase_torneo') || 'Octavos') as FaseTorneo
    const posRaw = String(formData.get('posicion_bracket') || '').trim()
    const posicion_bracket = posRaw ? Number(posRaw) : null

    if (!torneo_id || !fechaRaw) {
      return { error: 'El torneo y la fecha son obligatorios.' }
    }

    if (equipo_azul_id && equipo_rojo_id && equipo_azul_id === equipo_rojo_id) {
      return { error: 'El equipo Azul y el equipo Rojo no pueden ser el mismo.' }
    }

    // Asumimos que el input datetime-local viene en hora local Argentina (-03:00) si no incluye TZ
    const fechaIso = fechaRaw.includes('Z') || fechaRaw.includes('+') || fechaRaw.length > 16
      ? new Date(fechaRaw).toISOString()
      : new Date(`${fechaRaw}:00-03:00`).toISOString()

    const { error } = await supabase.from('partidas').insert({
      torneo_id,
      equipo_azul_id,
      equipo_rojo_id,
      fecha_partida: fechaIso,
      fase_torneo,
      posicion_bracket: Number.isFinite(posicion_bracket) ? posicion_bracket : null,
      estado: 'PROGRAMADO',
    })

    if (error) {
      return { error: error.message }
    }

    revalidateTorneoPages(torneo_id)
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Error al programar partida.' }
  }

  redirect('/admin/partidas?success=Partida+programada+exitosamente')
}

export async function updatePartidaAction(partidaId: string, formData: FormData) {
  const { supabase } = await requireAdmin()
  const fechaRaw = String(formData.get('fecha_partida') || '').trim()
  const fase_torneo = String(formData.get('fase_torneo') || 'Octavos') as FaseTorneo
  const estado = String(formData.get('estado') || 'PROGRAMADO') as PartidaEstado
  const vod_url = String(formData.get('vod_url') || '').trim() || null
  const posRaw = String(formData.get('posicion_bracket') || '').trim()
  const posicion_bracket = posRaw ? Number(posRaw) : null
  const equipo_azul_id = String(formData.get('equipo_azul_id') || '').trim() || null
  const equipo_rojo_id = String(formData.get('equipo_rojo_id') || '').trim() || null
  const swapSides = formData.get('swap_sides') === 'on'

  if (estado === 'EN_VIVO') {
    await supabase
      .from('partidas')
      .update({ estado: 'PROGRAMADO' })
      .eq('estado', 'EN_VIVO')
      .neq('id', partidaId)
  }

  const fecha_partida = fechaRaw
    ? fechaRaw.includes('Z') || fechaRaw.includes('+') || fechaRaw.length > 16
      ? new Date(fechaRaw).toISOString()
      : new Date(`${fechaRaw}:00-03:00`).toISOString()
    : undefined

  let azulFinal = equipo_azul_id
  let rojoFinal = equipo_rojo_id
  if (swapSides) {
    azulFinal = equipo_rojo_id
    rojoFinal = equipo_azul_id
  }

  const { data: updated, error } = await supabase
    .from('partidas')
    .update({
      ...(fecha_partida ? { fecha_partida } : {}),
      fase_torneo,
      estado,
      vod_url,
      posicion_bracket: Number.isFinite(posicion_bracket) ? posicion_bracket : null,
      equipo_azul_id: azulFinal,
      equipo_rojo_id: rojoFinal,
    })
    .eq('id', partidaId)
    .select('torneo_id')
    .single()

  if (error) {
    redirect(`/admin/partidas/${partidaId}/editar?error=${encodeURIComponent(error.message)}`)
  }

  revalidateTorneoPages(updated?.torneo_id)
  redirect('/admin/partidas?success=Partida+modificada+correctamente')
}

export async function updatePosicionBracketAction(
  partidaId: string,
  formData: FormData
) {
  const { supabase } = await requireAdmin()
  const posRaw = String(formData.get('posicion_bracket') || '').trim()
  const posicion_bracket = posRaw ? Number(posRaw) : null
  const torneoActual = String(formData.get('torneo_actual') || 'todos')
  const faseActual = String(formData.get('fase_actual') || 'todas')

  const { data } = await supabase
    .from('partidas')
    .update({ posicion_bracket: Number.isFinite(posicion_bracket) ? posicion_bracket : null })
    .eq('id', partidaId)
    .select('torneo_id')
    .single()

  revalidateTorneoPages(data?.torneo_id)

  const params = new URLSearchParams()
  if (torneoActual && torneoActual !== 'todos') params.set('torneo', torneoActual)
  if (faseActual && faseActual !== 'todas') params.set('fase', faseActual)
  const qs = params.toString()
  redirect(qs ? `/admin/partidas?${qs}` : '/admin/partidas')
}

export async function deletePartidaAction(partidaId: string) {
  const { supabase } = await requireAdmin()
  const { data } = await supabase
    .from('partidas')
    .delete()
    .eq('id', partidaId)
    .select('torneo_id')
    .single()

  revalidateTorneoPages(data?.torneo_id)
  redirect('/admin/partidas?success=Partida+eliminada')
}

export interface PlayerStatInput {
  equipo_id: string
  jugador_id: string
  nombre_nuevo?: string | null
  rol: string
  champion: string
  kills: number
  deaths: number
  assists: number
  cs: number
  dmg: number
}

export async function guardarStatsManualAction(payload: {
  partidaId: string
  duracionMinutos: number
  ganadorId: string
  jugadores: PlayerStatInput[]
}): Promise<{ success: boolean; error?: string }> {
  try {
    const { supabase } = await requireAdmin()
    const { partidaId, duracionMinutos, ganadorId, jugadores } = payload

    if (!ganadorId) {
      return { success: false, error: 'Debes seleccionar un equipo ganador.' }
    }

    // Limpiar estadísticas previas
    await supabase.from('estadisticas').delete().eq('partida_id', partidaId)

    const statsRows: Array<{
      partida_id: string
      jugador_id: string
      equipo_id: string
      rol: string
      champion_name: string
      kills: number
      deaths: number
      assists: number
      cs_min: number
      dmg_min: number
      win: boolean
    }> = []

    for (const row of jugadores) {
      let jugadorId = row.jugador_id

      if (!jugadorId || jugadorId === 'NEW') {
        const nombreNuevo = row.nombre_nuevo?.trim()
        if (!nombreNuevo) continue

        const validRoles: RolJuego[] = ['TOP', 'JUNGLE', 'MID', 'ADC', 'SUPPORT', 'FILL']
        const rolJuego: RolJuego = validRoles.includes(row.rol as RolJuego)
          ? (row.rol as RolJuego)
          : 'FILL'

        const { data: createdPlayer, error: playerErr } = await supabase
          .from('jugadores')
          .insert({
            nombre_invocador: nombreNuevo,
            rol_juego: rolJuego,
            tipo_rol: 'SUPLENTE',
            equipo_id: row.equipo_id,
          })
          .select('id')
          .single()

        if (playerErr || !createdPlayer) {
          return {
            success: false,
            error: `Error creando jugador ${nombreNuevo}: ${playerErr?.message}`,
          }
        }

        jugadorId = createdPlayer.id
      }

      statsRows.push({
        partida_id: partidaId,
        jugador_id: jugadorId,
        equipo_id: row.equipo_id,
        rol: row.rol || 'FILL',
        champion_name: row.champion || 'Aatrox',
        kills: Number(row.kills) || 0,
        deaths: Number(row.deaths) || 0,
        assists: Number(row.assists) || 0,
        cs_min: Number(row.cs) || 0,
        dmg_min: Number(row.dmg) || 0,
        win: row.equipo_id === ganadorId,
      })
    }

    if (statsRows.length > 0) {
      const { error: statsErr } = await supabase.from('estadisticas').insert(statsRows)
      if (statsErr) {
        return { success: false, error: statsErr.message }
      }
    }

    const duracionSegundos = Math.max(0, Math.round((Number(duracionMinutos) || 0) * 60))

    const { data: updatedPartida, error: partidaErr } = await supabase
      .from('partidas')
      .update({
        ganador_id: ganadorId,
        duracion_segundos: duracionSegundos,
        estado: 'FINALIZADO',
      })
      .eq('id', partidaId)
      .select('torneo_id')
      .single()

    if (partidaErr) {
      return { success: false, error: partidaErr.message }
    }

    await procesarAvanceBracket(supabase, partidaId, ganadorId)
    revalidateTorneoPages(updatedPartida?.torneo_id)

    return { success: true }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Error guardando planilla.',
    }
  }
}

export async function importarStatsRiotAction(
  partidaId: string,
  riotMatchId: string
): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const { supabase } = await requireAdmin()

    const { data: partida } = await supabase
      .from('partidas')
      .select('id, torneo_id, equipo_azul_id, equipo_rojo_id')
      .eq('id', partidaId)
      .maybeSingle()

    if (!partida || !partida.equipo_azul_id || !partida.equipo_rojo_id) {
      return {
        success: false,
        error: 'La partida debe tener ambos equipos asignados antes de importar.',
      }
    }

    const riotData = await importMatchStats(riotMatchId.trim())
    const { data: allJugadores } = await supabase
      .from('jugadores')
      .select('id, nombre_invocador, puuid')

    const jugadoresList = allJugadores ?? []

    await supabase.from('estadisticas').delete().eq('partida_id', partidaId)

    const toInsert: Array<{
      partida_id: string
      jugador_id: string
      equipo_id: string
      rol: string
      champion_name: string
      kills: number
      deaths: number
      assists: number
      cs_min: number
      dmg_min: number
      win: boolean
    }> = []

    for (const stat of riotData.stats) {
      const statLower = stat.summoner_name.toLowerCase()
      const baseName = statLower.split('#')[0]

      const matched = jugadoresList.find(
        (j) =>
          (j.puuid && j.puuid === stat.puuid) ||
          j.nombre_invocador.toLowerCase() === statLower ||
          j.nombre_invocador.toLowerCase().split('#')[0] === baseName
      )

      if (!matched) continue

      const equipoId = stat.team === 'azul' ? partida.equipo_azul_id : partida.equipo_rojo_id
      toInsert.push({
        partida_id: partidaId,
        jugador_id: matched.id,
        equipo_id: equipoId,
        rol: stat.role,
        champion_name: stat.champion_name,
        kills: stat.kills,
        deaths: stat.deaths,
        assists: stat.assists,
        cs_min: stat.cs_min,
        dmg_min: stat.dmg_min,
        win: stat.win,
      })
    }

    if (toInsert.length > 0) {
      await supabase.from('estadisticas').insert(toInsert)
    }

    const blueWon = riotData.stats.some((s) => s.team === 'azul' && s.win)
    const ganadorId = blueWon ? partida.equipo_azul_id : partida.equipo_rojo_id

    await supabase
      .from('partidas')
      .update({
        riot_match_id: riotMatchId.trim(),
        duracion_segundos: riotData.duration_segundos,
        ganador_id: ganadorId,
        estado: 'FINALIZADO',
      })
      .eq('id', partidaId)

    await procesarAvanceBracket(supabase, partidaId, ganadorId)
    revalidateTorneoPages(partida.torneo_id)

    return {
      success: true,
      message: `Importado exitosamente: ${toInsert.length} de 10 jugadores emparejados.`,
    }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Error al importar desde Riot API.',
    }
  }
}
