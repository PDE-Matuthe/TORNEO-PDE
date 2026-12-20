import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getTorneoActivo } from './torneos'
import { MAX_EQUIPOS_TORNEO } from '@/lib/inscripciones-constants'

export interface AuthTournamentTelemetry {
  torneoNombre: string | null
  aprobados: number
  pendientes: number
  maxEquipos: number
}

export async function getAuthTournamentTelemetry(): Promise<AuthTournamentTelemetry> {
  const fallback: AuthTournamentTelemetry = {
    torneoNombre: null,
    aprobados: 0,
    pendientes: 0,
    maxEquipos: MAX_EQUIPOS_TORNEO,
  }

  try {
    const supabase = await createSupabaseServerClient()
    if (!supabase) return fallback

    const torneo = await getTorneoActivo()
    if (!torneo) return fallback

    const [aprobadosRes, pendientesRes, equiposRes] = await Promise.all([
      supabase
        .from('inscripciones')
        .select('id', { count: 'exact', head: true })
        .eq('torneo_id', torneo.id)
        .eq('estado', 'APROBADO'),
      supabase
        .from('inscripciones')
        .select('id', { count: 'exact', head: true })
        .eq('torneo_id', torneo.id)
        .eq('estado', 'PENDIENTE'),
      supabase
        .from('torneo_equipos')
        .select('equipo_id', { count: 'exact', head: true })
        .eq('torneo_id', torneo.id),
    ])

    const inscAprobados = aprobadosRes.error ? 0 : (aprobadosRes.count ?? 0)
    const equiposDirectos = equiposRes.error ? 0 : (equiposRes.count ?? 0)
    const pendientes = pendientesRes.error ? 0 : (pendientesRes.count ?? 0)

    return {
      torneoNombre: torneo.nombre,
      aprobados: Math.max(inscAprobados, equiposDirectos),
      pendientes,
      maxEquipos: MAX_EQUIPOS_TORNEO,
    }
  } catch {
    return fallback
  }
}
