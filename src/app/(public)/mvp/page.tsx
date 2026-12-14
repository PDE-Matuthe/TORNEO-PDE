import { getTorneoActivo } from '@/lib/queries/torneos'
import { getMVPRanking } from '@/lib/queries/estadisticas'
import { MvpClientView } from '@/components/MvpClientView'

export const dynamic = 'force-dynamic'

export default async function MvpPage() {
  const torneo = await getTorneoActivo()
  const ranking = torneo ? await getMVPRanking(torneo.id) : []

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 min-h-[75vh]">
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-6xl font-black text-brand-cream-bright italic uppercase tracking-tighter mb-2">
          MVP Ranking
        </h1>
        <p className="text-brand-cream-muted uppercase tracking-widest text-xs font-bold">
          {torneo ? `${torneo.nombre} · Camino a la Leyenda` : 'Sin torneo activo'}
        </p>
      </div>

      {ranking.length > 0 ? (
        <MvpClientView ranking={ranking} />
      ) : (
        <div className="text-center py-20 bg-brand-surface rounded-xl border border-brand-border border-dashed">
          <h2 className="text-xl text-brand-cream-bright font-bold uppercase">Sin datos aún</h2>
          <p className="text-brand-cream-muted text-sm mt-2">
            El ranking se actualizará automáticamente al cargar las planillas de las partidas.
          </p>
        </div>
      )}
    </div>
  )
}
