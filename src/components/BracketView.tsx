import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import type { FaseTorneo, PartidaConEquipos } from '@/types/database'
import { formatFechaCortaAR } from '@/lib/format'

interface BracketViewProps {
  partidas: PartidaConEquipos[]
  torneoNombre?: string | null
}

export function BracketView({ partidas, torneoNombre }: BracketViewProps) {
  const tieneDieciseisavos = partidas.some((p) => p.fase_torneo === 'Dieciseisavos')

  const activeFases: FaseTorneo[] = tieneDieciseisavos
    ? ['Dieciseisavos', 'Octavos', 'Cuartos', 'Semifinal', 'Final']
    : ['Octavos', 'Cuartos', 'Semifinal', 'Final']

  const idealCounts: Record<FaseTorneo, number> = {
    Dieciseisavos: 16,
    Octavos: 8,
    Cuartos: 4,
    Semifinal: 2,
    Final: 1,
  }

  const bracketData: Record<FaseTorneo, PartidaConEquipos[]> = {
    Dieciseisavos: [],
    Octavos: [],
    Cuartos: [],
    Semifinal: [],
    Final: [],
  }

  for (const p of partidas) {
    if (bracketData[p.fase_torneo]) {
      bracketData[p.fase_torneo].push(p)
    }
  }

  return (
    <div className="max-w-[95vw] mx-auto py-12 overflow-x-auto min-h-[75vh]">
      <div className="text-center mb-14">
        <h1 className="text-4xl md:text-6xl font-black text-brand-cream-bright italic uppercase tracking-tighter mb-2">
          Fase Eliminatoria
        </h1>
        <p className="text-brand-cream-muted uppercase tracking-widest text-xs font-bold">
          {torneoNombre ? `${torneoNombre} · Bo1 desde Octavos` : 'Camino al Campeonato · Bo1'}
        </p>
      </div>

      <div className="flex flex-row items-stretch justify-center px-6 pb-16 min-w-max">
        {activeFases.map((fase, faseIndex) => {
          const matches = bracketData[fase]
          const totalSlots = Math.max(matches.length, idealCounts[fase])

          const slotMatches: Array<PartidaConEquipos | undefined> = Array.from(
            { length: totalSlots },
            (_, idx) => {
              const pos = idx + 1
              return (
                matches.find((m) => m.posicion_bracket === pos) ||
                matches.filter((m) => !m.posicion_bracket)[idx]
              )
            }
          )

          return (
            <div key={fase} className="flex flex-row items-stretch">
              <div className="flex flex-col justify-center relative min-w-[280px]">
                <div className="mb-6 text-center">
                  <span className="bg-brand-surface text-brand-cream-bright px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.2em] rounded border border-brand-cream/40 shadow">
                    {fase}
                  </span>
                </div>

                <div className="flex flex-col justify-around flex-grow gap-5">
                  {slotMatches.map((match, slotIdx) => {
                    if (!match) {
                      return (
                        <div
                          key={`${fase}-empty-${slotIdx}`}
                          className="w-full bg-brand-surface/60 border border-brand-border/70 rounded-lg overflow-hidden opacity-60 select-none"
                        >
                          <div className="flex items-center gap-3 px-4 py-3 border-b border-brand-border/60">
                            <div className="w-6 h-6 bg-brand-surface-alt rounded-full" />
                            <span className="text-sm font-bold text-brand-cream-muted italic">
                              Por definir
                            </span>
                          </div>
                          <div className="flex items-center gap-3 px-4 py-3">
                            <div className="w-6 h-6 bg-brand-surface-alt rounded-full" />
                            <span className="text-sm font-bold text-brand-cream-muted italic">
                              Por definir
                            </span>
                          </div>
                        </div>
                      )
                    }

                    const hasWinner = Boolean(match.ganador_id)
                    const isAzulWinner =
                      hasWinner && match.ganador_id === match.equipo_azul_id
                    const isRojoWinner =
                      hasWinner && match.ganador_id === match.equipo_rojo_id

                    return (
                      <div
                        key={match.id}
                        className="w-full bg-brand-surface border border-brand-border rounded-lg overflow-hidden shadow-lg hover:border-brand-cream transition-all"
                      >
                        <Link href={`/partida/${match.id}`} className="block">
                          <div
                            className={`flex items-center justify-between px-4 py-3 border-b border-brand-border/60 ${
                              isAzulWinner ? 'bg-brand-cream/15' : ''
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={match.equipo_azul?.logo_url || '/images/default-team.svg'}
                                alt={match.equipo_azul?.nombre || 'Por definir'}
                                className="w-6 h-6 object-contain shrink-0"
                              />
                              <span
                                className={`text-sm font-bold truncate ${
                                  match.equipo_azul
                                    ? isAzulWinner
                                      ? 'text-brand-cream-bright'
                                      : 'text-brand-cream'
                                    : 'text-brand-cream-muted italic'
                                }`}
                              >
                                {match.equipo_azul?.nombre || 'Por definir'}
                              </span>
                            </div>
                            <span
                              className={`font-mono font-black text-sm ${
                                isAzulWinner ? 'text-brand-cream-bright' : 'text-brand-cream-muted'
                              }`}
                            >
                              {hasWinner ? (isAzulWinner ? '1' : '0') : '-'}
                            </span>
                          </div>

                          <div
                            className={`flex items-center justify-between px-4 py-3 ${
                              isRojoWinner ? 'bg-brand-cream/15' : ''
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={match.equipo_rojo?.logo_url || '/images/default-team.svg'}
                                alt={match.equipo_rojo?.nombre || 'Por definir'}
                                className="w-6 h-6 object-contain shrink-0"
                              />
                              <span
                                className={`text-sm font-bold truncate ${
                                  match.equipo_rojo
                                    ? isRojoWinner
                                      ? 'text-brand-cream-bright'
                                      : 'text-brand-cream'
                                    : 'text-brand-cream-muted italic'
                                }`}
                              >
                                {match.equipo_rojo?.nombre || 'Por definir'}
                              </span>
                            </div>
                            <span
                              className={`font-mono font-black text-sm ${
                                isRojoWinner ? 'text-brand-cream-bright' : 'text-brand-cream-muted'
                              }`}
                            >
                              {hasWinner ? (isRojoWinner ? '1' : '0') : '-'}
                            </span>
                          </div>
                        </Link>

                        <div className="px-3 py-1.5 bg-brand-surface-alt flex justify-between items-center text-[10px] text-brand-cream-muted font-bold uppercase tracking-wider border-t border-brand-border/60">
                          <span>#{match.posicion_bracket ?? slotIdx + 1}</span>
                          {match.estado === 'EN_VIVO' ? (
                            <span className="text-brand-cream-bright animate-pulse">● LIVE</span>
                          ) : match.estado === 'FINALIZADO' ? (
                            <span className="text-emerald-300">Finalizado</span>
                          ) : (
                            <span>{formatFechaCortaAR(match.fecha_partida)}</span>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {faseIndex < activeFases.length - 1 && (
                <div className="flex flex-col items-center justify-center px-4 md:px-7">
                  <div className="h-full w-px bg-brand-border relative flex items-center justify-center">
                    <div className="w-8 h-8 bg-brand-surface border border-brand-border rounded-full flex items-center justify-center z-10">
                      <ChevronRight className="w-4 h-4 text-brand-cream" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
