import { Suspense } from 'react'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import {
  getAllTorneos,
  getGlobalCounts,
  getTorneoActivo,
} from '@/lib/queries/torneos'
import { getAllPartidas } from '@/lib/queries/partidas'
import { getAllEquipos } from '@/lib/queries/equipos'
import { getAllJugadores } from '@/lib/queries/jugadores'
import { isRiotApiConfigured } from '@/lib/services/riot'
import { isMercadoPagoConfigured } from '@/lib/services/mercadopago'
import { isLocalDbEnabled } from '@/lib/env'
import { getAllClipsFromDb } from '@/actions/clips'
import {
  AdminCommandCenter,
  type AdminInscripcionItem,
  type AdminTab,
} from '@/components/admin/AdminCommandCenter'

export const dynamic = 'force-dynamic'

const VALID_TABS: AdminTab[] = [
  'resumen',
  'inscripciones',
  'partidas',
  'torneos',
  'equipos',
  'jugadores',
  'clips',
]

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{
    tab?: string
    torneo?: string
    fase?: string
    success?: string
    error?: string
  }>
}) {
  const { tab, torneo, fase, success, error } = await searchParams
  const initialTab: AdminTab =
    tab && VALID_TABS.includes(tab as AdminTab) ? (tab as AdminTab) : 'resumen'

  const supabase = await createSupabaseServerClient()
  const [counts, torneoActivo, torneos, partidas, equipos, jugadores, clips] =
    await Promise.all([
      getGlobalCounts(),
      getTorneoActivo(),
      getAllTorneos(),
      getAllPartidas({ torneoId: 'todos', fase: 'todas' }),
      getAllEquipos(),
      getAllJugadores(),
      getAllClipsFromDb(),
    ])

  let inscripciones: AdminInscripcionItem[] = []
  if (supabase && torneoActivo) {
    const { data } = await supabase
      .from('inscripciones')
      .select('*, inscripcion_jugadores(*)')
      .eq('torneo_id', torneoActivo.id)
      .order('created_at', { ascending: false })
    inscripciones = (data ?? []) as AdminInscripcionItem[]
  }

  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto p-10 text-center font-mono text-xs uppercase tracking-widest text-brand-cream-muted">
          Cargando consola de comando...
        </div>
      }
    >
      <AdminCommandCenter
        initialTab={initialTab}
        initialTorneoFilter={torneo || torneoActivo?.id || 'todos'}
        initialFaseFilter={fase || 'todas'}
        successMessage={success}
        errorMessage={error}
        torneoActivo={torneoActivo}
        torneos={torneos}
        inscripciones={inscripciones}
        partidas={partidas}
        equipos={equipos}
        jugadores={jugadores}
        clips={clips}
        counts={counts}
        integrations={{
          localDb: isLocalDbEnabled(),
          riotReady: isRiotApiConfigured(),
          mpReady: isMercadoPagoConfigured(),
        }}
      />
    </Suspense>
  )
}
