import { formatFechaLargaAR, getFechaKeyAR } from '@/lib/format'
import { CalendarioMatchCard } from '@/components/CalendarioMatchCard'
import type { PartidaConEquipos } from '@/types/database'

export function CalendarioContent({
  torneoNombre,
  partidas,
}: {
  torneoNombre?: string | null
  partidas: PartidaConEquipos[]
}) {
  const now = new Date()
  const todayKey = getFechaKeyAR(now)

  const matchesToday: PartidaConEquipos[] = []
  const matchesFuture: PartidaConEquipos[] = []
  const matchesPast: PartidaConEquipos[] = []

  for (const m of partidas) {
    const mKey = getFechaKeyAR(m.fecha_partida)
    if (m.estado === 'EN_VIVO' || (mKey === todayKey && m.estado !== 'FINALIZADO')) {
      matchesToday.push(m)
    } else if (m.estado === 'FINALIZADO' || new Date(m.fecha_partida) < now) {
      matchesPast.push(m)
    } else {
      matchesFuture.push(m)
    }
  }

  matchesFuture.sort(
    (a, b) => new Date(a.fecha_partida).getTime() - new Date(b.fecha_partida).getTime()
  )
  matchesPast.sort(
    (a, b) => new Date(b.fecha_partida).getTime() - new Date(a.fecha_partida).getTime()
  )

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-14">
      <div className="text-center">
        <h1 className="text-4xl md:text-6xl font-black text-brand-cream-bright uppercase italic tracking-tighter">
          Calendario
        </h1>
        <p className="text-brand-cream-muted text-sm mt-2 font-bold tracking-widest uppercase">
          {torneoNombre || 'Sin torneo activo'}
        </p>
      </div>

      {partidas.length === 0 && (
        <div className="text-center py-16 bg-brand-surface border border-brand-border border-dashed rounded-xl text-brand-cream-muted">
          No hay partidas programadas para este torneo todavía.
        </div>
      )}

      {matchesToday.length > 0 && (
        <section>
          <h2 className="text-2xl md:text-3xl font-black text-brand-cream-bright italic uppercase mb-6 border-l-4 border-brand-cream pl-4">
            Jugando Hoy / En Vivo
          </h2>
          <div className="grid gap-5">
            {matchesToday.map((m) => (
              <CalendarioMatchCard key={m.id} match={m} />
            ))}
          </div>
        </section>
      )}

      {matchesFuture.length > 0 && (
        <section>
          <h2 className="text-2xl md:text-3xl font-black text-brand-cream italic uppercase mb-6 border-l-4 border-brand-border pl-4">
            Próximamente
          </h2>
          <div className="space-y-4">
            {matchesFuture.map((m, idx) => {
              const label = formatFechaLargaAR(m.fecha_partida)
              const prevLabel =
                idx > 0 ? formatFechaLargaAR(matchesFuture[idx - 1].fecha_partida) : ''
              return (
                <div key={m.id} className="space-y-3">
                  {label !== prevLabel && (
                    <h3 className="text-base text-brand-cream-bright font-bold uppercase tracking-widest pt-3 border-b border-brand-border pb-2 capitalize">
                      {label}
                    </h3>
                  )}
                  <CalendarioMatchCard match={m} />
                </div>
              )
            })}
          </div>
        </section>
      )}

      {matchesPast.length > 0 && (
        <section>
          <h2 className="text-2xl md:text-3xl font-black text-brand-cream italic uppercase mb-6 border-l-4 border-brand-border pl-4">
            Resultados Anteriores
          </h2>
          <div className="space-y-4">
            {matchesPast.map((m, idx) => {
              const label = formatFechaLargaAR(m.fecha_partida)
              const prevLabel =
                idx > 0 ? formatFechaLargaAR(matchesPast[idx - 1].fecha_partida) : ''
              return (
                <div key={m.id} className="space-y-3">
                  {label !== prevLabel && (
                    <h3 className="text-base text-brand-cream-muted font-bold uppercase tracking-widest pt-3 border-b border-brand-border pb-2 capitalize">
                      {label}
                    </h3>
                  )}
                  <CalendarioMatchCard match={m} isPast />
                </div>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
