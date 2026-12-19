'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Calendar, GitFork, Radio } from 'lucide-react'

interface HeroArena3DProps {
  torneoNombre: string | null
  partidasHoyCount: number
  hayEnVivo: boolean
  proximaPartida?: {
    id: string
    azulNombre: string
    rojoNombre: string
    horaAR: string
    fase: string
  } | null
}

interface Particle {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  size: number
  isCream: boolean
}

export function HeroArena3D({
  torneoNombre,
  partidasHoyCount,
  hayEnVivo,
  proximaPartida,
}: HeroArena3DProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointerTarget = useRef({ x: 0, y: 0, active: false })
  const pointerSmooth = useRef({ x: 0, y: 0 })

  const [tilt, setTilt] = useState({ rx: 4, ry: -6, gx: 50, gy: 40, active: false })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let animId = 0
    let width = 0
    let height = 0
    let zOffset = 0

    const particles: Particle[] = Array.from({ length: 58 }, () => ({
      x: (Math.random() - 0.5) * 2.2,
      y: (Math.random() - 0.5) * 1.4,
      z: Math.random() * 1.8 + 0.2,
      vx: (Math.random() - 0.5) * 0.0008,
      vy: -Math.random() * 0.0007 - 0.0002,
      vz: -Math.random() * 0.0022 - 0.0008,
      size: Math.random() * 2.4 + 0.8,
      isCream: Math.random() > 0.28,
    }))

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)

    const render = () => {
      // Suavizado de cámara hacia el puntero
      pointerSmooth.current.x += (pointerTarget.current.x - pointerSmooth.current.x) * 0.06
      pointerSmooth.current.y += (pointerTarget.current.y - pointerSmooth.current.y) * 0.06

      const camX = pointerSmooth.current.x
      const camY = pointerSmooth.current.y

      ctx.clearRect(0, 0, width, height)

      // Resplandor radial central con desplazamiento parallax
      const glowX = width * 0.65 + camX * 70
      const glowY = height * 0.45 + camY * 50
      const rad = ctx.createRadialGradient(glowX, glowY, 10, glowX, glowY, width * 0.65)
      rad.addColorStop(0, 'rgba(180, 32, 34, 0.42)')
      rad.addColorStop(0.5, 'rgba(116, 20, 21, 0.18)')
      rad.addColorStop(1, 'rgba(22, 4, 5, 0)')
      ctx.fillStyle = rad
      ctx.fillRect(0, 0, width, height)

      // Haces diagonales inspirados en los tajos del logo PDE
      ctx.save()
      ctx.strokeStyle = 'rgba(225, 217, 212, 0.07)'
      ctx.lineWidth = 1.5
      for (let i = -2; i <= 3; i++) {
        const baseX = width * (0.2 + i * 0.22) + camX * (18 + i * 4)
        ctx.beginPath()
        ctx.moveTo(baseX, 0)
        ctx.lineTo(baseX - height * 0.45, height)
        ctx.stroke()
      }
      ctx.restore()

      // Malla / piso 3D en perspectiva avanzando hacia el espectador
      const horizonY = height * 0.56 + camY * 26
      const vanishX = width * 0.5 + camX * 90
      const floorHeight = height - horizonY

      if (!reducedMotion) {
        zOffset = (zOffset + 0.012) % 1
      }

      ctx.save()
      ctx.beginPath()
      ctx.rect(0, horizonY, width, Math.max(0, floorHeight))
      ctx.clip()

      // Líneas horizontales de profundidad (perspectiva cuadrática)
      const rows = 14
      for (let r = 0; r < rows; r++) {
        const t = ((r + zOffset) / rows)
        const p = t * t
        const y = horizonY + p * floorHeight
        const alpha = 0.04 + p * 0.22
        ctx.strokeStyle = `rgba(225, 217, 212, ${alpha.toFixed(3)})`
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(width, y)
        ctx.stroke()
      }

      // Líneas radiales convergentes al punto de fuga 3D
      const cols = 18
      for (let c = -cols / 2; c <= cols / 2; c++) {
        const spread = c * (width * 0.16)
        ctx.strokeStyle = 'rgba(225, 217, 212, 0.11)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(vanishX + c * 8, horizonY)
        ctx.lineTo(vanishX + spread, height + 20)
        ctx.stroke()
      }
      ctx.restore()

      // Partículas 3D flotantes (brasas crema y destellos rojos)
      for (const p of particles) {
        if (!reducedMotion) {
          p.x += p.vx
          p.y += p.vy
          p.z += p.vz
          if (p.z <= 0.15 || p.y < -0.9) {
            p.x = (Math.random() - 0.5) * 2.2
            p.y = 0.75
            p.z = 1.9
          }
        }

        const scale = 1 / p.z
        const sx = width * 0.5 + (p.x - camX * 0.25) * width * 0.45 * scale
        const sy = height * 0.48 + (p.y - camY * 0.25) * height * 0.45 * scale

        if (sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) continue

        const radius = Math.max(0.6, p.size * scale * 0.9)
        const alpha = Math.min(0.85, (2 - p.z) * 0.55)
        ctx.fillStyle = p.isCream
          ? `rgba(245, 240, 235, ${alpha.toFixed(2)})`
          : `rgba(185, 36, 38, ${alpha.toFixed(2)})`
        ctx.beginPath()
        ctx.arc(sx, sy, radius, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!reducedMotion) {
        animId = window.requestAnimationFrame(render)
      }
    }

    animId = window.requestAnimationFrame(render)

    return () => {
      window.cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = sectionRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1 // -1 .. 1
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1 // -1 .. 1

    pointerTarget.current = { x: nx, y: ny, active: true }
    setTilt({
      rx: -ny * 14,
      ry: nx * 16,
      gx: ((nx + 1) / 2) * 100,
      gy: ((ny + 1) / 2) * 100,
      active: true,
    })
  }

  const handleMouseLeave = () => {
    pointerTarget.current = { x: 0, y: 0, active: false }
    setTilt({ rx: 4, ry: -6, gx: 50, gy: 40, active: false })
  }

  const marqueeItems = [
    'PUNILLA DEERS ESPORTS',
    'OCTAVOS DE FINAL BO1',
    '16 EQUIPOS',
    'UN SOLO CAMPEÓN',
    'STREAM EN VIVO',
    'RANKING MVP OFICIAL',
  ]

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-[calc(100svh-72px)] flex flex-col justify-between overflow-hidden bg-gradient-to-b from-brand-bg via-brand-surface to-brand-obsidian border-b border-brand-border"
    >
      {/* Lienzo 3D reactivo */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Viñeta sutil para máxima legibilidad del texto crema */}
      <div className="absolute inset-0 bg-gradient-to-r from-brand-obsidian/70 via-brand-bg/35 to-transparent pointer-events-none" />

      {/* Contenido Principal Asimétrico */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 py-10 md:py-14 flex-1 flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center w-full">
          {/* Columna Izquierda: Tipografía Display + CTAs + Telemetría */}
          <div className="lg:col-span-7 space-y-6 animate-slash-in">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 bg-brand-surface-alt/90 border border-brand-cream/30 clip-slash-sm text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-brand-cream-bright">
              {hayEnVivo ? (
                <>
                  <Radio className="w-3.5 h-3.5 text-red-400 animate-pulse" />
                  <span>TRANSMISIÓN EN VIVO AHORA</span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-brand-cream-bright animate-pulse" />
                  <span>
                    {torneoNombre ? torneoNombre : 'TEMPORADA OFICIAL // OCTAVOS BO1'}
                  </span>
                </>
              )}
            </div>

            <div className="space-y-1">
              <div className="font-display text-5xl sm:text-7xl md:text-8xl leading-[0.9] tracking-tight uppercase text-outline-cream select-none">
                TORNEO PDE
              </div>
              <h1 className="font-display text-6xl sm:text-8xl md:text-[6.5rem] leading-[0.88] tracking-tight uppercase text-brand-cream-bright drop-shadow-[0_10px_30px_rgba(0,0,0,0.55)]">
                PUNILLA DEERS
              </h1>
            </div>

            <p className="text-brand-cream-muted text-base sm:text-lg max-w-xl leading-relaxed font-medium">
              Dieciséis escuadras. Eliminación directa al mejor de una partida. Sigue cada
              llave, estadística y jugada del torneo amateur más intenso de la región.
            </p>

            {/* CTAs biselados */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/calendario?vista=bracket"
                className="group relative overflow-hidden bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt font-black uppercase tracking-widest text-xs sm:text-sm px-7 py-4 clip-slash-sm inline-flex items-center gap-3 shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition-transform hover:-translate-y-0.5"
              >
                <GitFork className="w-4 h-4" />
                <span>Explorar Bracket</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                href="/calendario"
                className="bg-brand-surface-alt/85 hover:bg-brand-surface text-brand-cream-bright border border-brand-cream/40 hover:border-brand-cream font-bold uppercase tracking-widest text-xs sm:text-sm px-6 py-4 clip-slash-sm inline-flex items-center gap-2.5 transition-all"
              >
                <Calendar className="w-4 h-4 text-brand-cream" />
                <span>
                  {partidasHoyCount > 0
                    ? `Partidas Hoy (${partidasHoyCount})`
                    : 'Ver Calendario'}
                </span>
              </Link>
            </div>

            {/* Tarjeta compacta próxima partida o telemetría */}
            <div className="pt-4 border-t border-brand-cream/20 flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] font-mono uppercase tracking-widest text-brand-cream-muted">
              <span>FORMATO: BO1 ELIMINACIÓN</span>
              <span className="text-brand-border">•</span>
              <span>LLAVE: 16 EQUIPOS</span>
              {proximaPartida && (
                <>
                  <span className="text-brand-border">•</span>
                  <Link
                    href={`/partida/${proximaPartida.id}`}
                    className="text-brand-cream-bright hover:underline font-bold"
                  >
                    PRÓXIMA: {proximaPartida.azulNombre} vs {proximaPartida.rojoNombre} (
                    {proximaPartida.horaAR} HS)
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Columna Derecha: Monolito 3D Interactivo del Logo PDE */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <div
              className="relative w-full max-w-[340px] sm:max-w-[390px] aspect-[4/5]"
              style={{ perspective: '1200px' }}
            >
              <div
                className={`relative w-full h-full transition-transform ${
                  tilt.active ? 'duration-75 ease-out' : 'duration-700 ease-out animate-float3d'
                }`}
                style={{
                  transformStyle: 'preserve-3d',
                  transform: tilt.active
                    ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
                    : undefined,
                }}
              >
                {/* Capa 1 (Fondo 0px): Placa obsidiana con bordes crema y grilla técnica */}
                <div
                  className="absolute inset-0 bg-brand-obsidian border border-brand-cream/35 clip-slash shadow-[0_35px_80px_rgba(0,0,0,0.75)] bg-grid-pde overflow-hidden"
                  style={{ transform: 'translateZ(0px)' }}
                >
                  {/* Corte diagonal decorativo */}
                  <div className="absolute -right-12 top-10 w-64 h-16 bg-brand-bg/50 -rotate-45 border-y border-brand-cream/20" />
                  <div className="absolute -left-12 bottom-14 w-64 h-10 bg-brand-red/40 -rotate-45 border-y border-brand-cream/15" />
                </div>

                {/* Capa 2 (+18px): Reflejo especular dinámico siguiendo el cursor */}
                <div
                  className="absolute inset-0 clip-slash pointer-events-none"
                  style={{
                    transform: 'translateZ(18px)',
                    background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(245, 240, 235, 0.22), transparent 55%)`,
                  }}
                />

                {/* Capa 3 (+48px): Logo Oficial PDE flotando en relieve */}
                <div
                  className="absolute inset-8 sm:inset-10 flex flex-col items-center justify-center"
                  style={{ transform: 'translateZ(48px)' }}
                >
                  <div className="relative p-3 bg-brand-bg border-2 border-brand-cream/60 clip-slash shadow-[0_25px_50px_rgba(0,0,0,0.85)]">
                    <img
                      src="/images/logo-pde.jpg"
                      alt="Logo Oficial Torneo PDE"
                      className="w-44 h-44 sm:w-52 sm:h-52 object-cover"
                    />
                  </div>
                  <div className="mt-5 text-center">
                    <div className="font-display text-2xl tracking-wider uppercase text-brand-cream-bright">
                      EDICIÓN OFICIAL
                    </div>
                    <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-brand-cream-muted">
                      LEAGUE OF LEGENDS · 5V5
                    </div>
                  </div>
                </div>

                {/* Capa 4 (+80px): Badges flotantes de broadcast con máximo paralaje */}
                <div
                  className="absolute -top-3 -left-3 bg-brand-cream text-brand-surface-alt px-3.5 py-1.5 clip-slash-sm font-mono text-[10px] font-bold uppercase tracking-widest shadow-xl"
                  style={{ transform: 'translateZ(80px)' }}
                >
                  PDE // 2026
                </div>

                <div
                  className="absolute -bottom-3 -right-3 bg-brand-bg border border-brand-cream text-brand-cream-bright px-3.5 py-1.5 clip-slash-sm font-mono text-[10px] font-bold uppercase tracking-widest shadow-xl"
                  style={{ transform: 'translateZ(80px)' }}
                >
                  16 TEAMS · BO1
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cinta Marquee Inferior estilo TV Broadcast */}
      <div className="relative z-10 w-full bg-brand-cream text-brand-bg border-y border-brand-cream-bright py-2.5 overflow-hidden select-none">
        <div className="animate-marquee">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center shrink-0">
              {marqueeItems.map((item, idx) => (
                <span
                  key={`${dup}-${idx}`}
                  className="font-display text-lg sm:text-xl tracking-wider uppercase mx-5 inline-flex items-center gap-5"
                >
                  <span>{item}</span>
                  <span className="text-brand-surface-alt text-sm">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
