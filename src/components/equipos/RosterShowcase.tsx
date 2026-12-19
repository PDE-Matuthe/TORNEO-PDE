'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, BarChart2, Brain, RefreshCw } from 'lucide-react'
import type { Jugador } from '@/types/database'
import { TiltCard3D } from '@/components/home/TiltCard3D'
import { RevealOnScroll } from '@/components/home/RevealOnScroll'

const LANE_ORDER: Record<string, number> = {
  TOP: 1,
  JUNGLE: 2,
  JGL: 2,
  MID: 3,
  MIDDLE: 3,
  ADC: 4,
  BOT: 4,
  SUPPORT: 5,
  SUPP: 5,
  SUP: 5,
  FILL: 6,
}

const LANE_SHORT: Record<string, string> = {
  TOP: 'TOP',
  JUNGLE: 'JGL',
  JGL: 'JGL',
  MID: 'MID',
  MIDDLE: 'MID',
  ADC: 'ADC',
  BOT: 'ADC',
  SUPPORT: 'SUP',
  SUPP: 'SUP',
  SUP: 'SUP',
  FILL: 'FLX',
}

interface RosterShowcaseProps {
  titulares: Jugador[]
  suplentes: Jugador[]
  staff: Jugador[]
}

export function RosterShowcase({ titulares, suplentes, staff }: RosterShowcaseProps) {
  const orderedTitulares = useMemo(() => {
    return [...titulares].sort((a, b) => {
      const ordA = LANE_ORDER[(a.rol_juego || 'FILL').toUpperCase()] ?? 99
      const ordB = LANE_ORDER[(b.rol_juego || 'FILL').toUpperCase()] ?? 99
      if (ordA !== ordB) return ordA - ordB
      return a.nombre_invocador.localeCompare(b.nombre_invocador)
    })
  }, [titulares])

  const [revealedCount, setRevealedCount] = useState(0)

  useEffect(() => {
    if (orderedTitulares.length === 0) return

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setRevealedCount(orderedTitulares.length)
      return
    }

    setRevealedCount(0)
    let step = 0
    const timer = setInterval(() => {
      step += 1
      setRevealedCount(step)
      if (step >= orderedTitulares.length) {
        clearInterval(timer)
      }
    }, 130)

    return () => clearInterval(timer)
  }, [orderedTitulares.length])

  return (
    <div className="space-y-14">
      {orderedTitulares.length > 0 && (
        <section>
          <div className="flex items-center gap-3 mb-6">
            <div className="h-8 w-1 bg-brand-cream" />
            <div>
              <div className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-brand-cream-muted">
                PRESENTACIÓN DE ESCUADRA
              </div>
              <h2 className="text-2xl md:text-3xl font-black text-brand-cream-bright uppercase italic leading-none">
                Alineación Titular
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
            {orderedTitulares.map((p, idx) => {
              const isVisible = idx < revealedCount
              const roleKey = (p.rol_juego || 'FILL').toUpperCase()
              const laneShort = LANE_SHORT[roleKey] || roleKey.slice(0, 3)

              return (
                <div
                  key={p.id}
                  style={{
                    transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                  className={`transition-all duration-500 ${
                    isVisible
                      ? 'opacity-100 translate-y-0 scale-100 skew-x-0'
                      : 'opacity-0 translate-y-8 scale-95 -skew-x-2'
                  }`}
                >
                  <TiltCard3D maxTilt={6}>
                    <Link
                      href={`/jugador/${p.id}`}
                      className="group pde-shimmer-card bg-brand-surface clip-slash border border-brand-border hover:border-brand-cream overflow-hidden block transition-colors shadow-xl"
                    >
                      <div className="bg-brand-surface-alt px-4 py-3 flex justify-between items-center border-b border-brand-border">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold text-brand-cream-muted">
                            0{idx + 1}
                          </span>
                          <span className="text-brand-cream-bright font-black text-xs tracking-widest">
                            {p.rol_juego || 'FILL'}
                          </span>
                        </div>
                        <BarChart2 className="w-4 h-4 text-brand-cream-muted group-hover:text-brand-cream-bright group-hover:scale-110 transition-all" />
                      </div>

                      <div className="p-6 flex flex-col items-center gap-4">
                        <div className="relative w-16 h-16 rounded-full flex items-center justify-center bg-brand-surface-alt border-2 border-brand-cream/60 group-hover:border-brand-cream-bright group-hover:scale-110 transition-all duration-300 shadow-[0_0_20px_rgba(225,217,212,0.12)] group-hover:shadow-[0_0_28px_rgba(245,240,235,0.28)]">
                          <span className="font-display text-xl tracking-wider text-brand-cream-bright">
                            {laneShort}
                          </span>
                        </div>

                        <div className="text-center min-w-0 w-full">
                          <h3 className="text-lg font-bold text-brand-cream-bright group-hover:text-brand-cream transition truncate">
                            {p.nombre_invocador}
                          </h3>
                          <p className="text-[11px] text-brand-cream-muted font-mono uppercase tracking-widest mt-0.5">
                            TITULAR
                          </p>
                        </div>

                        <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-brand-cream-muted opacity-70 group-hover:opacity-100 group-hover:text-brand-cream-bright transition-all">
                          <span>Ver estadísticas</span>
                          <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </Link>
                  </TiltCard3D>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {(suplentes.length > 0 || staff.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {suplentes.length > 0 && (
            <section className="lg:col-span-2">
              <RevealOnScroll variant="slash">
                <h3 className="text-lg font-bold text-brand-cream-muted uppercase tracking-widest mb-5 border-b border-brand-border pb-2 flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 text-brand-cream" /> Reservas
                </h3>
              </RevealOnScroll>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {suplentes.map((p, idx) => (
                  <RevealOnScroll key={p.id} variant="up" delayMs={idx * 80}>
                    <Link
                      href={`/jugador/${p.id}`}
                      className="group pde-shimmer-card flex items-center justify-between gap-4 bg-brand-surface p-4 clip-slash-sm border border-brand-border hover:border-brand-cream transition-all"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-11 h-11 bg-brand-surface-alt rounded flex items-center justify-center font-black text-brand-cream-bright border border-brand-border group-hover:border-brand-cream transition-colors shrink-0">
                          {(p.rol_juego || 'F').slice(0, 1)}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-brand-cream-bright font-bold truncate">
                            {p.nombre_invocador}
                          </h4>
                          <span className="text-xs text-brand-cream-muted font-bold uppercase">
                            {p.rol_juego || 'FLEX'}
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-brand-cream-muted group-hover:text-brand-cream-bright group-hover:translate-x-1 transition-all shrink-0" />
                    </Link>
                  </RevealOnScroll>
                ))}
              </div>
            </section>
          )}

          {staff.length > 0 && (
            <section className="lg:col-span-1">
              <RevealOnScroll variant="slash">
                <h3 className="text-lg font-bold text-brand-cream-muted uppercase tracking-widest mb-5 border-b border-brand-border pb-2 flex items-center gap-2">
                  <Brain className="w-4 h-4 text-brand-cream" /> Coaching Staff
                </h3>
              </RevealOnScroll>
              <div className="space-y-3">
                {staff.map((p, idx) => (
                  <RevealOnScroll key={p.id} variant="up" delayMs={idx * 80}>
                    <div className="pde-shimmer-card bg-brand-surface border border-brand-border p-4 clip-slash-sm flex items-center justify-between">
                      <div>
                        <h4 className="text-brand-cream-bright font-bold">{p.nombre_invocador}</h4>
                        <span className="text-xs text-brand-cream-muted font-bold uppercase">
                          {p.tipo_rol}
                        </span>
                      </div>
                      <Brain className="w-5 h-5 text-brand-cream-muted" />
                    </div>
                  </RevealOnScroll>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
