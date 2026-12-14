'use client'

import { useRef, useState } from 'react'

interface TiltCard3DProps {
  children: React.ReactNode
  className?: string
  maxTilt?: number
}

export function TiltCard3D({
  children,
  className = '',
  maxTilt = 7,
}: TiltCard3DProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [style, setStyle] = useState({
    rx: 0,
    ry: 0,
    mx: 50,
    my: 50,
    active: false,
  })

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = ((e.clientX - rect.left) / rect.width) * 100
    const py = ((e.clientY - rect.top) / rect.height) * 100
    const nx = (px / 100) * 2 - 1
    const ny = (py / 100) * 2 - 1

    setStyle({
      rx: -ny * maxTilt,
      ry: nx * maxTilt,
      mx: px,
      my: py,
      active: true,
    })
  }

  const handleMouseLeave = () => {
    setStyle({ rx: 0, ry: 0, mx: 50, my: 50, active: false })
  }

  return (
    <div style={{ perspective: '1000px' }} className="h-full">
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`relative h-full transition-transform ${
          style.active ? 'duration-100 ease-out' : 'duration-500 ease-out'
        } ${className}`}
        style={{
          transform: style.active
            ? `rotateX(${style.rx}deg) rotateY(${style.ry}deg) translateZ(6px)`
            : 'rotateX(0deg) rotateY(0deg) translateZ(0px)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
          style={{
            opacity: style.active ? 1 : 0,
            background: `radial-gradient(280px circle at ${style.mx}% ${style.my}%, rgba(245, 240, 235, 0.14), transparent 70%)`,
          }}
        />
        {children}
      </div>
    </div>
  )
}
