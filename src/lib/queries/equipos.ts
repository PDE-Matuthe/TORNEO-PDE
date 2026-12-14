import { createSupabaseServerClient } from '@/lib/supabase/server'
import type { Equipo } from '@/types/database'

export async function getAllEquipos(): Promise<Equipo[]> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return []

  const { data, error } = await supabase
    .from('equipos')
    .select('*')
    .order('nombre', { ascending: true })

  if (error) {
    console.error('Error en getAllEquipos:', error.message)
    return []
  }

  return data ?? []
}

export async function getEquipoById(equipoId: string): Promise<Equipo | null> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return null

  const { data, error } = await supabase
    .from('equipos')
    .select('*')
    .eq('id', equipoId)
    .maybeSingle()

  if (error) {
    console.error('Error en getEquipoById:', error.message)
    return null
  }

  return data
}

export async function getEquiposByTorneo(torneoId: string): Promise<Equipo[]> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return []

  const { data, error } = await supabase
    .from('torneo_equipos')
    .select('equipos(*)')
    .eq('torneo_id', torneoId)

  if (error || !data) {
    console.error('Error en getEquiposByTorneo:', error?.message)
    return []
  }

  const equipos = data
    .map((row) => (row as unknown as { equipos: Equipo | null }).equipos)
    .filter((eq): eq is Equipo => eq !== null)

  return equipos.sort((a, b) => a.nombre.localeCompare(b.nombre))
}
