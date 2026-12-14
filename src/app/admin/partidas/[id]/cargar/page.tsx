import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { getPartidaById } from '@/lib/queries/partidas'
import { getEstadisticasByPartida } from '@/lib/queries/estadisticas'
import { getJugadoresByEquipo } from '@/lib/queries/jugadores'
import { isRiotApiConfigured } from '@/lib/services/riot'
import { PlanillaPartidaEditor } from '@/components/PlanillaPartidaEditor'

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
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-brand-cream-bright italic uppercase">
            Planilla Oficial
          </h1>
          <p className="text-xs text-brand-cream-muted uppercase font-bold">
            {partida.torneo?.nombre} · {partida.fase_torneo}
          </p>
        </div>

        <Link
          href="/admin/partidas"
          className="text-brand-cream-muted hover:text-brand-cream-bright font-bold text-sm inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </Link>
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
