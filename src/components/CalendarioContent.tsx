import { formatFechaLargaAR } from '@/lib/format'
import { CalendarioMatchCard } from '@/components/CalendarioMatchCard'
import { RevealOnScroll } from '@/components/home/RevealOnScroll'
import type { PartidaConEquipos } from '@/types/database'

export function CalendarioContent({
  torneoNombre,
  partidas,
  embedded = false,
}: {
  torneoNombre?: string | null
  partidas: PartidaConEquipos[]
  embedded?: boolean
}) {
  const matchesLive = partidas
    .filter((m) => m.estado === 'EN_VIVO')
    .sort(
      (a, b) => new Date(a.fecha_partida).getTime() - new Date(b.fecha_partida).getTime()
    )

  const chronologicalMatches = partidas
    .filter((m) => m.estado !== 'EN_VIVO')
    .sort(
      (a, b) => new Date(a.fecha_partida).getTime() - new Date(b.fecha_partida).getTime()
    )

  return (
    <div
      className={
        embedded
          ? 'max-w-5xl mx-auto px-4 pt-4 pb-12 space-y-14'
          : 'max-w-5xl mx-auto px-4 py-12 space-y-14'
      }
    >
      {!embedded && (
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-black text-brand-cream-bright uppercase italic tracking-tighter">
            Calendario
          </h1>
          <p className="text-brand-cream-muted text-sm mt-2 font-bold tracking-widest uppercase">
            {torneoNombre || 'Sin torneo activo'}
          </p>
        </div>
      )}

      {partidas.length === 0 && (
        <div className="text-center py-16 bg-brand-surface border border-brand-border border-dashed rounded-xl text-brand-cream-muted">
          No hay partidas programadas para este torneo todavía.
        </div>
      )}

      {matchesLive.length > 0 && (
        <section>
          <RevealOnScroll variant="slash">
            <h2 className="text-2xl md:text-3xl font-black text-brand-cream-bright italic uppercase mb-6 border-l-4 border-brand-cream pl-4">
              En Vivo Ahora
            </h2>
          </RevealOnScroll>
          <div className="grid gap-5">
            {matchesLive.map((m, idx) => (
              <RevealOnScroll key={m.id} variant="up" delayMs={Math.min(idx * 75, 300)}>
                <CalendarioMatchCard match={m} />
              </RevealOnScroll>
            ))}
          </div>
        </section>
      )}

      {chronologicalMatches.length > 0 && (
        <section>
          <RevealOnScroll variant="slash">
            <h2 className="text-2xl md:text-3xl font-black text-brand-cream italic uppercase mb-6 border-l-4 border-brand-border pl-4">
              Cronograma
            </h2>
          </RevealOnScroll>
          <div className="space-y-4">
            {chronologicalMatches.map((m, idx) => {
              const label = formatFechaLargaAR(m.fecha_partida)
              const prevLabel =
                idx > 0
                  ? formatFechaLargaAR(chronologicalMatches[idx - 1].fecha_partida)
                  : ''
              return (
                <RevealOnScroll key={m.id} variant="up" delayMs={Math.min(idx * 75, 300)}>
                  <div className="space-y-3">
                    {label !== prevLabel && (
                      <h3 className="text-base text-brand-cream-bright font-bold uppercase tracking-widest pt-3 border-b border-brand-border pb-2 capitalize">
                        {label}
                      </h3>
                    )}
                    <CalendarioMatchCard match={m} isPast={m.estado === 'FINALIZADO'} />
                  </div>
                </RevealOnScroll>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
