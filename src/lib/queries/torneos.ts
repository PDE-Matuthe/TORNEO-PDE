import { createSupabaseServerClient } from '@/lib/supabase/server'
import type { Torneo, TorneoConConteo } from '@/types/database'

export async function getAllTorneos(): Promise<TorneoConConteo[]> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return []

  const { data: torneos, error } = await supabase
    .from('torneos')
    .select('*, torneo_equipos(count)')
    .order('fecha_inicio', { ascending: false, nullsFirst: false })

  if (error || !torneos) {
    console.error('Error en getAllTorneos:', error?.message)
    return []
  }

  return torneos.map((t) => {
    const { torneo_equipos, ...rest } = t as Torneo & {
      torneo_equipos: { count: number }[] | null
    }
    return {
      ...rest,
      equipo_count: torneo_equipos?.[0]?.count ?? 0,
    }
  })
}

export async function getTorneoById(torneoId: string): Promise<Torneo | null> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return null

  const { data, error } = await supabase
    .from('torneos')
    .select('*')
    .eq('id', torneoId)
    .maybeSingle()

  if (error) {
    console.error('Error en getTorneoById:', error.message)
    return null
  }

  return data
}

export async function getTorneoActivo(): Promise<Torneo | null> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return null

  const { data, error } = await supabase
    .from('torneos')
    .select('*')
    .eq('activo', true)
    .limit(1)
    .maybeSingle()

  if (error) {
    console.error('Error en getTorneoActivo:', error.message)
    return null
  }

  return data
}

export async function getGlobalCounts() {
  const supabase = await createSupabaseServerClient()
  if (!supabase) {
    return { torneos: 0, equipos: 0, jugadores: 0, partidas: 0, partidasPendientes: 0 }
  }

  const [torneosRes, equiposRes, jugadoresRes, partidasRes, pendientesRes] =
    await Promise.all([
      supabase.from('torneos').select('*', { count: 'exact', head: true }),
      supabase.from('equipos').select('*', { count: 'exact', head: true }),
      supabase.from('jugadores').select('*', { count: 'exact', head: true }),
      supabase.from('partidas').select('*', { count: 'exact', head: true }),
      supabase
        .from('partidas')
        .select('*', { count: 'exact', head: true })
        .is('ganador_id', null),
    ])

  return {
    torneos: torneosRes.count ?? 0,
    equipos: equiposRes.count ?? 0,
    jugadores: jugadoresRes.count ?? 0,
    partidas: partidasRes.count ?? 0,
    partidasPendientes: pendientesRes.count ?? 0,
  }
}
