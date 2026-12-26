import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { getPartidaById } from '@/lib/queries/partidas'
import { getEstadisticasByPartida } from '@/lib/queries/estadisticas'
import { getJugadoresByEquipo } from '@/lib/queries/jugadores'
import { isRiotApiConfigured } from '@/lib/services/riot'
import { PlanillaPartidaEditor } from '@/components/PlanillaPartidaEditor'
import { ADMIN_BACK_BTN } from '@/components/admin/admin-styles'

export const dynamic = 'force-dynamic'

export default async function CargarPartidaPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const partida = await getPartidaById(id)
  if (!partida) notFound()

  const [stats, jugadoresAzul, jugadoresRojo] = await Promise.all([
    getEstadisticasByPartida(id),
    partida.equipo_azul_id ? getJugadoresByEquipo(partida.equipo_azul_id) : [],
    partida.equipo_rojo_id ? getJugadoresByEquipo(partida.equipo_rojo_id) : [],
  ])

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-3.5">
        <Link href="/admin?tab=partidas" className={ADMIN_BACK_BTN}>
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-brand-cream-muted">
            {partida.torneo?.nombre} · {partida.fase_torneo}
          </p>
          <h1 className="font-display text-3xl text-brand-cream-bright uppercase leading-none">
            Planilla Oficial 5v5
          </h1>
        </div>
      </div>

      <PlanillaPartidaEditor
        partida={partida}
        jugadoresAzul={jugadoresAzul}
        jugadoresRojo={jugadoresRojo}
        stats={stats}
        riotConfigured={isRiotApiConfigured()}
      />
    </div>
  )
}
