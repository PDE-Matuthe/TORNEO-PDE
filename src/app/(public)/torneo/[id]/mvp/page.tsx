import { notFound } from 'next/navigation'
import { getTorneoById } from '@/lib/queries/torneos'
import { getMVPRanking } from '@/lib/queries/estadisticas'
import { MvpClientView } from '@/components/MvpClientView'

export const dynamic = 'force-dynamic'

export default async function TorneoMvpPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const torneo = await getTorneoById(id)
  if (!torneo) notFound()

  const ranking = await getMVPRanking(id)

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 min-h-[75vh]">
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-6xl font-black text-brand-cream-bright italic uppercase tracking-tighter mb-2">
          MVP Ranking
        </h1>
        <p className="text-brand-cream-muted uppercase tracking-widest text-xs font-bold">
          {torneo.nombre}
        </p>
      </div>

      {ranking.length > 0 ? (
        <MvpClientView ranking={ranking} />
      ) : (
        <div className="text-center py-20 bg-brand-surface rounded-xl border border-brand-border border-dashed text-brand-cream-muted">
          No hay estadísticas registradas en este torneo.
        </div>
      )}
    </div>
  )
}
