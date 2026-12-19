'use client'

import { useEffect, useRef, useState } from 'react'

export type RevealVariant = 'up' | 'left' | 'right' | 'scale' | 'slash'

const VARIANT_CLASSES: Record<RevealVariant, { hidden: string; visible: string }> = {
  up: {
    hidden: 'opacity-0 translate-y-8',
    visible: 'opacity-100 translate-y-0',
  },
  left: {
    hidden: 'opacity-0 -translate-x-10',
    visible: 'opacity-100 translate-x-0',
  },
  right: {
    hidden: 'opacity-0 translate-x-10',
    visible: 'opacity-100 translate-x-0',
  },
  scale: {
    hidden: 'opacity-0 scale-95 translate-y-4',
    visible: 'opacity-100 scale-100 translate-y-0',
  },
  slash: {
    hidden: 'opacity-0 translate-y-7 -skew-x-3',
    visible: 'opacity-100 translate-y-0 skew-x-0',
  },
}

export function RevealOnScroll({
  children,
  className = '',
  delayMs = 0,
  durationMs = 750,
  variant = 'up',
}: {
  children: React.ReactNode
  className?: string
  delayMs?: number
  durationMs?: number
  variant?: RevealVariant
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisible(true)
      return
    }

    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.12 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const stateClasses = visible ? VARIANT_CLASSES[variant].visible : VARIANT_CLASSES[variant].hidden

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delayMs}ms`,
        transitionDuration: `${durationMs}ms`,
        transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className={`transition-[opacity,transform] will-change-transform ${stateClasses} ${className}`}
    >
      {children}
    </div>
  )
}
