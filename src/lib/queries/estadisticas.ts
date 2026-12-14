import { createSupabaseServerClient } from '@/lib/supabase/server'
import type { EstadisticaConJugador, MvpRankingRow } from '@/types/database'

export interface ResumenJugador {
  partidas_jugadas: number
  victorias: number
  total_kills: number
  total_deaths: number
  total_assists: number
  avg_cs: number
  avg_dmg: number
}

export interface TopChampionJugador {
  champion_name: string
  partidas: number
  victorias: number
  total_kills: number
  total_deaths: number
  total_assists: number
}

export interface HistorialJugadorItem {
  partida_id: string
  champion_name: string
  kills: number
  deaths: number
  assists: number
  win: boolean
  cs_min: number
  dmg_min: number
  rol: string
  fecha_partida: string | null
}

export async function getMVPRanking(torneoId: string): Promise<MvpRankingRow[]> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return []

  const { data, error } = await supabase.rpc('get_mvp_ranking', {
    p_torneo_id: torneoId,
  })

  if (error) {
    console.error('Error en getMVPRanking:', error.message)
    return []
  }

  return data ?? []
}

export async function getEstadisticasByPartida(
  partidaId: string
): Promise<EstadisticaConJugador[]> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return []

  const { data, error } = await supabase
    .from('estadisticas')
    .select('*, jugador:jugadores(id, nombre_invocador, rol_juego)')
    .eq('partida_id', partidaId)

  if (error || !data) {
    console.error('Error en getEstadisticasByPartida:', error?.message)
    return []
  }

  return data as unknown as EstadisticaConJugador[]
}

export async function getPerfilEstadisticasJugador(jugadorId: string): Promise<{
  resumen: ResumenJugador
  topChampions: TopChampionJugador[]
  historial: HistorialJugadorItem[]
}> {
  const empty = {
    resumen: {
      partidas_jugadas: 0,
      victorias: 0,
      total_kills: 0,
      total_deaths: 0,
      total_assists: 0,
      avg_cs: 0,
      avg_dmg: 0,
    },
    topChampions: [],
    historial: [],
  }

  const supabase = await createSupabaseServerClient()
  if (!supabase) return empty

  const { data, error } = await supabase
    .from('estadisticas')
    .select('*, partida:partidas(id, fecha_partida)')
    .eq('jugador_id', jugadorId)

  if (error || !data || data.length === 0) {
    if (error) console.error('Error en getPerfilEstadisticasJugador:', error.message)
    return empty
  }

  type StatWithMatch = (typeof data)[number] & {
    partida: { id: string; fecha_partida: string } | null
  }

  const rows = data as unknown as StatWithMatch[]

  let totalKills = 0
  let totalDeaths = 0
  let totalAssists = 0
  let totalCs = 0
  let totalDmg = 0
  let victorias = 0

  const champMap = new Map<string, TopChampionJugador>()

  for (const row of rows) {
    totalKills += row.kills
    totalDeaths += row.deaths
    totalAssists += row.assists
    totalCs += Number(row.cs_min)
    totalDmg += Number(row.dmg_min)
    if (row.win) victorias += 1

    const current = champMap.get(row.champion_name) ?? {
      champion_name: row.champion_name,
      partidas: 0,
      victorias: 0,
      total_kills: 0,
      total_deaths: 0,
      total_assists: 0,
    }
    current.partidas += 1
    if (row.win) current.victorias += 1
    current.total_kills += row.kills
    current.total_deaths += row.deaths
    current.total_assists += row.assists
    champMap.set(row.champion_name, current)
  }

  const games = rows.length

  const topChampions = Array.from(champMap.values())
    .sort((a, b) => b.partidas - a.partidas || b.victorias - a.victorias)
    .slice(0, 3)

  const historial: HistorialJugadorItem[] = rows
    .sort((a, b) => {
      const dateA = a.partida?.fecha_partida ? new Date(a.partida.fecha_partida).getTime() : 0
      const dateB = b.partida?.fecha_partida ? new Date(b.partida.fecha_partida).getTime() : 0
      return dateB - dateA
    })
    .slice(0, 10)
    .map((r) => ({
      partida_id: r.partida_id,
      champion_name: r.champion_name,
      kills: r.kills,
      deaths: r.deaths,
      assists: r.assists,
      win: r.win,
      cs_min: Number(r.cs_min),
      dmg_min: Number(r.dmg_min),
      rol: r.rol,
      fecha_partida: r.partida?.fecha_partida ?? null,
    }))

  return {
    resumen: {
      partidas_jugadas: games,
      victorias,
      total_kills: totalKills,
      total_deaths: totalDeaths,
      total_assists: totalAssists,
      avg_cs: totalCs / games,
      avg_dmg: totalDmg / games,
    },
    topChampions,
    historial,
  }
}
