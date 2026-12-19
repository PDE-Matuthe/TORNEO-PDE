'use client'

import { useEffect, useRef, useState } from 'react'

interface StatItem {
  label: string
  sublabel: string
  value: number
}

function CountUpNumber({ target, active }: { target: number; active: boolean }) {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (!active) return
    if (target <= 0) {
      setCurrent(0)
      return
    }

    const duration = 900
    const start = performance.now()
    let frame = 0

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCurrent(Math.round(target * eased))
      if (progress < 1) {
        frame = requestAnimationFrame(tick)
      }
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, active])

  return <>{String(current).padStart(2, '0')}</>
}

export function AnimatedStatsBar({
  torneos,
  equipos,
  jugadores,
  partidas,
}: {
  torneos: number
  equipos: number
  jugadores: number
  partidas: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setActive(true)
      return
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setActive(true)
          obs.disconnect()
        }
      },
      { threshold: 0.2 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const items: StatItem[] = [
    { label: 'Ediciones', sublabel: 'HISTORIAL', value: torneos },
    { label: 'Equipos', sublabel: 'ESCUADRAS', value: equipos },
    { label: 'Jugadores', sublabel: 'INVOCADORES', value: jugadores },
    { label: 'Partidas', sublabel: 'ENFRENTAMIENTOS', value: partidas },
  ]

  return (
    <div ref={ref} className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
      {items.map((item, idx) => (
        <div
          key={item.label}
          style={{
            transitionDelay: `${idx * 90}ms`,
            transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          className={`group pde-shimmer-card bg-brand-surface-alt hover:bg-brand-cream border border-brand-border hover:border-brand-cream-bright p-6 sm:p-8 clip-slash transition-all duration-500 hover:-translate-y-1 cursor-default shadow-xl ${
            active ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-6 scale-95'
          }`}
        >
          <div className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-brand-cream-muted group-hover:text-brand-bg transition-colors">
            {item.sublabel}
          </div>
          <div className="font-display text-5xl sm:text-6xl md:text-7xl text-brand-cream-bright group-hover:text-brand-bg mt-2 leading-none transition-colors">
            <CountUpNumber target={item.value} active={active} />
          </div>
          <div className="mt-3 text-sm font-black uppercase tracking-wider text-brand-cream group-hover:text-brand-surface-alt transition-colors">
            {item.label}
          </div>
        </div>
      ))}
    </div>
  )
}
