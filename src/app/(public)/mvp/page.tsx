import { getTorneoActivo } from '@/lib/queries/torneos'
import { getMVPRanking } from '@/lib/queries/estadisticas'
import { MvpClientView } from '@/components/MvpClientView'

export const dynamic = 'force-dynamic'

export default async function MvpPage() {
  const torneo = await getTorneoActivo()
  const ranking = torneo ? await getMVPRanking(torneo.id) : []

  return (
    <div className="bg-brand-obsidian min-h-screen">
      <div className="relative overflow-hidden bg-gradient-to-b from-brand-bg/35 via-brand-obsidian to-brand-obsidian bg-grid-pde border-b border-white/10">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-cream/50 to-transparent animate-glow-line" />
        <div className="max-w-6xl mx-auto px-4 pt-12 pb-8 text-center animate-slash-in">
          <h1 className="text-4xl md:text-6xl font-black text-brand-cream-bright italic uppercase tracking-tighter mb-2">
            MVP Ranking
          </h1>
          <p className="text-brand-cream-muted uppercase tracking-widest text-xs font-bold">
            {torneo ? `${torneo.nombre} · Camino a la Leyenda` : 'Sin torneo activo'}
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10">
        {ranking.length > 0 ? (
          <MvpClientView ranking={ranking} />
        ) : (
          <div className="text-center py-20 bg-[#1b1213] rounded-xl border border-white/10 border-dashed">
            <h2 className="text-xl text-brand-cream-bright font-bold uppercase">Sin datos aún</h2>
            <p className="text-brand-cream-muted text-sm mt-2">
              El ranking se actualizará automáticamente al cargar las planillas de las partidas.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
