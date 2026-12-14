import { createSupabaseServerClient } from '@/lib/supabase/server'
import type { FaseTorneo, PartidaConEquipos } from '@/types/database'

const FASE_ORDER: Record<FaseTorneo, number> = {
  Dieciseisavos: 1,
  Octavos: 2,
  Cuartos: 3,
  Semifinal: 4,
  Final: 5,
}

const PARTIDA_SELECT = `
  *,
  torneo:torneos(id, nombre),
  equipo_azul:equipos!partidas_equipo_azul_id_fkey(id, nombre, siglas, logo_url),
  equipo_rojo:equipos!partidas_equipo_rojo_id_fkey(id, nombre, siglas, logo_url)
`

export async function getAllPartidas(filtros?: {
  torneoId?: string
  fase?: string
}): Promise<PartidaConEquipos[]> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return []

  let query = supabase
    .from('partidas')
    .select(PARTIDA_SELECT)
    .order('fecha_partida', { ascending: false })

  if (filtros?.torneoId && filtros.torneoId !== 'todos') {
    query = query.eq('torneo_id', filtros.torneoId)
  }

  if (filtros?.fase && filtros.fase !== 'todas') {
    query = query.eq('fase_torneo', filtros.fase as FaseTorneo)
  }

  const { data, error } = await query

  if (error || !data) {
    console.error('Error en getAllPartidas:', error?.message)
    return []
  }

  return data as unknown as PartidaConEquipos[]
}

export async function getPartidasByTorneo(torneoId: string): Promise<PartidaConEquipos[]> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return []

  const { data, error } = await supabase
    .from('partidas')
    .select(PARTIDA_SELECT)
    .eq('torneo_id', torneoId)
    .order('fecha_partida', { ascending: true })

  if (error || !data) {
    console.error('Error en getPartidasByTorneo:', error?.message)
    return []
  }

  return data as unknown as PartidaConEquipos[]
}

export async function getPartidasBracket(torneoId: string): Promise<PartidaConEquipos[]> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return []

  const { data, error } = await supabase
    .from('partidas')
    .select(PARTIDA_SELECT)
    .eq('torneo_id', torneoId)

  if (error || !data) {
    console.error('Error en getPartidasBracket:', error?.message)
    return []
  }

  const typed = data as unknown as PartidaConEquipos[]
  return typed.sort((a, b) => {
    const faseDiff = (FASE_ORDER[a.fase_torneo] ?? 99) - (FASE_ORDER[b.fase_torneo] ?? 99)
    if (faseDiff !== 0) return faseDiff
    return (a.posicion_bracket ?? 99) - (b.posicion_bracket ?? 99)
  })
}

export async function getPartidaById(partidaId: string): Promise<PartidaConEquipos | null> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return null

  const { data, error } = await supabase
    .from('partidas')
    .select(PARTIDA_SELECT)
    .eq('id', partidaId)
    .maybeSingle()

  if (error || !data) {
    if (error) console.error('Error en getPartidaById:', error.message)
    return null
  }

  const partida = data as unknown as PartidaConEquipos

  const { data: stats } = await supabase
    .from('estadisticas')
    .select('equipo_id, kills')
    .eq('partida_id', partidaId)

  let azulKills = 0
  let rojoKills = 0
  for (const s of stats ?? []) {
    if (s.equipo_id && s.equipo_id === partida.equipo_azul_id) azulKills += s.kills
    if (s.equipo_id && s.equipo_id === partida.equipo_rojo_id) rojoKills += s.kills
  }

  return {
    ...partida,
    azul_kills: azulKills,
    rojo_kills: rojoKills,
  }
}
