'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight, Shield, Users } from 'lucide-react'
import type { Equipo } from '@/types/database'

interface EquiposHeroIntroProps {
  torneoNombre?: string | null
  equipos: Pick<Equipo, 'id' | 'nombre' | 'siglas' | 'logo_url'>[]
}

export function EquiposHeroIntro({ torneoNombre, equipos }: EquiposHeroIntroProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (equipos.length <= 1 || paused) return
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % equipos.length)
    }, 3500)
    return () => clearInterval(timer)
  }, [equipos.length, paused])

  const activeTeam = equipos[activeIndex] ?? null

  function handlePrev() {
    if (equipos.length <= 1) return
    setActiveIndex((prev) => (prev - 1 + equipos.length) % equipos.length)
  }

  function handleNext() {
    if (equipos.length <= 1) return
    setActiveIndex((prev) => (prev + 1) % equipos.length)
  }

  return (
    <section className="relative bg-brand-obsidian border-b border-brand-border overflow-hidden">
      {/* Fondo cinematográfico */}
      <img
        src="https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Darius_0.jpg"
        alt="Equipos Torneo PDE"
        className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity scale-105 pointer-events-none select-none"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-brand-obsidian via-brand-obsidian/85 to-brand-bg/55 pointer-events-none" />
      <div className="absolute inset-0 bg-grid-pde opacity-60 pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-cream/60 to-transparent animate-glow-line" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-12 md:pt-20 md:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Columna izquierda: Título épico + telemetría */}
          <div className="lg:col-span-7 space-y-6 animate-slash-in">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-brand-cream text-brand-surface-alt text-[11px] font-mono font-black uppercase tracking-widest clip-slash-sm shadow-lg">
              <Shield className="w-3.5 h-3.5" />
              <span>{torneoNombre ? `${torneoNombre}` : 'TORNEO OFICIAL PDE'}</span>
            </div>

            <h1 className="font-display text-5xl sm:text-7xl md:text-8xl uppercase tracking-tight leading-[0.88] text-brand-cream-bright">
              <span className="block">LA ARENA</span>
              <span className="block text-outline-cream">DE LOS</span>
              <span className="block text-brand-cream">EQUIPOS</span>
            </h1>

            <p className="text-brand-cream-muted text-sm sm:text-base max-w-xl leading-relaxed border-l-2 border-brand-cream pl-4">
              Conoce a las escuadras que luchan por la gloria en la Grieta del Invocador.
              Explora sus titulares por línea, suplentes, staff técnico y rendimiento individual.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#equipos-grid"
                className="group bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt font-black uppercase tracking-widest text-xs sm:text-sm px-6 py-3.5 clip-slash-sm inline-flex items-center gap-2.5 shadow-xl transition-transform hover:-translate-y-0.5"
              >
                <Users className="w-4 h-4" />
                <span>Explorar Escuadras</span>
                <ArrowDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
              </a>

              <div className="flex flex-wrap items-center gap-3 px-4 py-2.5 bg-brand-surface-alt/80 border border-brand-border clip-slash-sm text-[11px] font-mono font-bold uppercase tracking-widest text-brand-cream-muted">
                <span className="text-brand-cream-bright">
                  {String(equipos.length).padStart(2, '0')} Escuadras
                </span>
                <span className="text-brand-border hidden sm:inline">•</span>
                <span className="hidden sm:inline">Rosters Oficiales</span>
              </div>
            </div>
          </div>

          {/* Columna derecha: Spotlight dinámico de equipos */}
          {activeTeam && (
            <div
              className="lg:col-span-5"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
            >
              <div className="relative pde-shimmer-card bg-brand-surface/90 backdrop-blur-md border border-brand-cream/40 clip-slash p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
                <div className="flex items-center justify-between text-[11px] font-mono font-bold uppercase tracking-widest text-brand-cream-muted mb-5">
                  <span className="text-brand-cream">
                    ESCUADRA DESTACADA #{String(activeIndex + 1).padStart(2, '0')} /{' '}
                    {String(equipos.length).padStart(2, '0')}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Equipo anterior"
                      className="p-1.5 rounded bg-brand-surface-alt border border-brand-border hover:border-brand-cream text-brand-cream transition"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Siguiente equipo"
                      className="p-1.5 rounded bg-brand-surface-alt border border-brand-border hover:border-brand-cream text-brand-cream transition"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div
                  key={activeTeam.id}
                  className="flex flex-col items-center text-center py-3 animate-slash-in"
                >
                  <div className="w-28 h-28 sm:w-32 sm:h-32 mb-4 flex items-center justify-center animate-float3d">
                    <img
                      src={activeTeam.logo_url || '/images/default-team.svg'}
                      alt={activeTeam.nombre}
                      className="w-full h-full object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.6)]"
                    />
                  </div>

                  <span className="px-3 py-0.5 bg-brand-cream text-brand-surface-alt text-[11px] font-mono font-black uppercase tracking-[0.25em] clip-slash-sm mb-2">
                    {activeTeam.siglas}
                  </span>

                  <h2 className="font-display text-3xl sm:text-4xl uppercase tracking-tight text-brand-cream-bright">
                    {activeTeam.nombre}
                  </h2>

                  <Link
                    href={`/equipos/${activeTeam.id}`}
                    className="mt-5 inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-brand-cream hover:text-brand-cream-bright border-b border-brand-cream/40 pb-1 transition-colors"
                  >
                    <span>Ver Roster Completo</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* Barra de progreso visual */}
                <div className="mt-4 flex gap-1 justify-center">
                  {equipos.map((eq, idx) => (
                    <button
                      key={eq.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Ver ${eq.nombre}`}
                      className={`h-1 rounded-full transition-all ${
                        idx === activeIndex
                          ? 'w-6 bg-brand-cream-bright'
                          : 'w-1.5 bg-brand-border hover:bg-brand-cream/50'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Cinta inferior con todas las escuadras */}
      {equipos.length > 0 && (
        <div className="relative z-10 bg-brand-surface-alt/90 border-t border-brand-border/80 py-2.5 overflow-hidden select-none">
          <div className="animate-marquee items-center gap-8 text-[11px] font-mono font-bold uppercase tracking-[0.22em] text-brand-cream-muted">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-8 shrink-0 pr-8">
                {equipos.map((eq) => (
                  <span key={`${dup}-${eq.id}`} className="inline-flex items-center gap-2">
                    <span className="text-brand-cream-bright font-black">[{eq.siglas}]</span>
                    <span>{eq.nombre}</span>
                    <span className="text-brand-cream/30 pl-4">◆</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
