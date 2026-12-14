import { createSupabaseServerClient } from '@/lib/supabase/server'
import type { Jugador, JugadorConEquipo, TipoRol } from '@/types/database'

const TIPO_ROL_ORDER: Record<TipoRol, number> = {
  COACH: 1,
  STAFF: 2,
  TITULAR: 3,
  SUPLENTE: 4,
}

function sortJugadores<T extends Pick<Jugador, 'tipo_rol' | 'rol_juego' | 'nombre_invocador'>>(
  rows: T[]
): T[] {
  return [...rows].sort((a, b) => {
    const orderDiff = (TIPO_ROL_ORDER[a.tipo_rol] ?? 9) - (TIPO_ROL_ORDER[b.tipo_rol] ?? 9)
    if (orderDiff !== 0) return orderDiff
    const roleA = a.rol_juego ?? 'ZZZ'
    const roleB = b.rol_juego ?? 'ZZZ'
    if (roleA !== roleB) return roleA.localeCompare(roleB)
    return a.nombre_invocador.localeCompare(b.nombre_invocador)
  })
}

export async function getAllJugadores(): Promise<JugadorConEquipo[]> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return []

  const { data, error } = await supabase
    .from('jugadores')
    .select('*, equipo:equipos(id, nombre, siglas, logo_url)')

  if (error || !data) {
    console.error('Error en getAllJugadores:', error?.message)
    return []
  }

  const typed = data as unknown as JugadorConEquipo[]
  return typed.sort((a, b) => {
    const eqA = a.equipo?.nombre ?? 'ZZZ'
    const eqB = b.equipo?.nombre ?? 'ZZZ'
    if (eqA !== eqB) return eqA.localeCompare(eqB)
    return (
      (TIPO_ROL_ORDER[a.tipo_rol] ?? 9) - (TIPO_ROL_ORDER[b.tipo_rol] ?? 9) ||
      a.nombre_invocador.localeCompare(b.nombre_invocador)
    )
  })
}

export async function getJugadorById(jugadorId: string): Promise<JugadorConEquipo | null> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return null

  const { data, error } = await supabase
    .from('jugadores')
    .select('*, equipo:equipos(id, nombre, siglas, logo_url)')
    .eq('id', jugadorId)
    .maybeSingle()

  if (error) {
    console.error('Error en getJugadorById:', error.message)
    return null
  }

  return (data as unknown as JugadorConEquipo) ?? null
}

export async function getJugadoresByEquipo(equipoId: string): Promise<Jugador[]> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return []

  const { data, error } = await supabase
    .from('jugadores')
    .select('*')
    .eq('equipo_id', equipoId)

  if (error || !data) {
    console.error('Error en getJugadoresByEquipo:', error?.message)
    return []
  }

  return sortJugadores(data)
}

export async function getFreeAgents(): Promise<Jugador[]> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return []

  const { data, error } = await supabase
    .from('jugadores')
    .select('*')
    .is('equipo_id', null)
    .order('nombre_invocador', { ascending: true })

  if (error) {
    console.error('Error en getFreeAgents:', error.message)
    return []
  }

  return data ?? []
}
