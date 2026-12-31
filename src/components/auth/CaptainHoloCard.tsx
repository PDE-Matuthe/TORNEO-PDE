'use client'

import { useMemo, useRef, useState } from 'react'
import { CheckCircle2, Fingerprint, Lock, Shield, Sparkles } from 'lucide-react'
import { useAuthPortal } from './AuthPortalContext'

function computeSerialCode(seed: string): string {
  const clean = seed.trim().toUpperCase()
  if (!clean) return 'PDE-32T-0000'
  let hash = 2166136261
  for (let i = 0; i < clean.length; i++) {
    hash ^= clean.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  const hex = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0').slice(0, 4)
  return `PDE-32T-${hex}`
}

function splitRiotId(raw: string): { gameName: string; tagLine: string; hasCustom: boolean } {
  const trimmed = raw.trim()
  if (!trimmed) {
    return { gameName: 'INVOCADOR', tagLine: 'LAS', hasCustom: false }
  }
  const hashIdx = trimmed.indexOf('#')
  if (hashIdx === -1) {
    return { gameName: trimmed, tagLine: 'LAS', hasCustom: true }
  }
  const gameName = trimmed.slice(0, hashIdx).trim() || 'INVOCADOR'
  const tagLine = trimmed.slice(hashIdx + 1).trim().toUpperCase() || 'LAS'
  return { gameName, tagLine, hasCustom: true }
}

const ARMOR_LABELS = ['SIN CLAVE', 'NIVEL I', 'NIVEL II', 'NIVEL III', 'BLINDAJE MÁX']

export function CaptainHoloCard({
  torneoNombre,
  aprobados,
  maxEquipos,
}: {
  torneoNombre?: string | null
  aprobados: number
  maxEquipos: number
}) {
  const {
    mode,
    nombre,
    riotId,
    email,
    focusedField,
    progress,
    passwordScore,
    status,
  } = useAuthPortal()

  const cardRef = useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false })

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    setTilt({
      rx: (0.5 - py) * 15,
      ry: (px - 0.5) * 18,
      gx: px * 100,
      gy: py * 100,
      hovering: true,
    })
  }

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false })
  }

  const serial = useMemo(
    () => computeSerialCode(`${nombre}|${riotId}|${email}`),
    [nombre, riotId, email]
  )
  const parsedRiot = useMemo(() => splitRiotId(riotId), [riotId])

  const displayCaptain =
    mode === 'register'
      ? nombre.trim() || 'NUEVO CAPITÁN'
      : email.trim()
        ? email.split('@')[0].toUpperCase()
        : 'CAPITÁN PDE'

  const isReady = progress >= 0.99
  const isError = status === 'error'
  const isSuccess = status === 'success'

  return (
    <div className="perspective-[1200px] w-full max-w-[440px] select-none">
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
          transition: tilt.hovering
            ? 'transform 90ms ease-out'
            : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`relative rounded-xl overflow-hidden border backdrop-blur-xl p-4 sm:p-5 shadow-[0_24px_65px_rgba(0,0,0,0.75)] transition-colors duration-300 ${
          isError
            ? 'bg-[#1a0608]/90 border-rose-500/70 shadow-rose-950/50'
            : isSuccess || isReady
              ? 'bg-[#160b0d]/90 border-brand-cream/70 shadow-brand-bg/40'
              : 'bg-[#100809]/85 border-white/15'
        }`}
      >
        {/* Foil holográfico iridiscente reactivo al cursor */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45 mix-blend-screen transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle at ${tilt.gx.toFixed(1)}% ${tilt.gy.toFixed(1)}%, rgba(245,240,235,0.28) 0%, rgba(180,28,36,0.22) 34%, rgba(56,189,248,0.08) 58%, transparent 78%)`,
          }}
        />

        {/* Patrón técnico diagonal + marca de agua del Ciervo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid-pde opacity-35"
        />
        <img
          src="/images/ciervo-crest.png"
          alt=""
          draggable={false}
          className="pointer-events-none absolute -right-6 -bottom-6 w-44 h-44 object-contain opacity-[0.13] drop-shadow-[0_0_25px_rgba(245,240,235,0.3)]"
        />

        {/* Haz láser de escaneo cuando el usuario tipea en Login o Recuperación */}
        {(mode !== 'register' || focusedField !== null) && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-brand-cream/70 to-transparent opacity-60 animate-pulse"
            style={{
              top: `${18 + Math.round(progress * 66)}%`,
              transition: 'top 360ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
        )}

        {/* Cabecera de la Credencial */}
        <div className="relative z-10 flex items-center justify-between gap-3 border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-2.5">
            <img
              src="/images/pde-wordmark.svg"
              alt="PDE"
              draggable={false}
              className="h-5 w-auto object-contain"
            />
            <span className="h-3.5 w-px bg-white/20" />
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-brand-cream-muted">
              {mode === 'register'
                ? 'PASE DE CAPITÁN'
                : mode === 'recover'
                  ? 'LLAVE DE RESCATE'
                  : 'TERMINAL DE ACCESO'}
            </span>
          </div>

          <span className="font-mono text-[10px] font-bold tracking-widest px-2 py-0.5 rounded bg-black/50 border border-white/15 text-brand-cream">
            {serial}
          </span>
        </div>

        {/* Cuerpo grabado en vivo */}
        <div className="relative z-10 py-4 space-y-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[9px] font-mono uppercase tracking-[0.3em] text-brand-cream-muted flex items-center gap-1.5">
                <Fingerprint className="w-3 h-3 text-brand-cream" />
                <span>
                  {mode === 'register' ? 'IDENTIDAD GRABADA EN VIVO' : 'IDENTIFICADOR DE CUENTA'}
                </span>
              </div>
              <div
                className={`mt-1 font-display text-2xl sm:text-3xl uppercase tracking-wide truncate transition-colors ${
                  nombre.trim() || email.trim()
                    ? 'text-brand-cream-bright drop-shadow-[0_2px_12px_rgba(245,240,235,0.28)]'
                    : 'text-brand-cream-muted/50'
                }`}
              >
                {displayCaptain}
                {(focusedField === 'nombre' || focusedField === 'email') && (
                  <span className="inline-block w-1.5 h-5 ml-1 align-middle bg-brand-cream animate-pulse" />
                )}
              </div>
            </div>

            {/* Estado del chip holográfico */}
            <div
              className={`shrink-0 px-2.5 py-1 clip-slash-sm border text-[9px] font-mono font-black uppercase tracking-widest flex items-center gap-1 ${
                isError
                  ? 'bg-rose-950/80 border-rose-400/60 text-rose-200'
                  : isSuccess
                    ? 'bg-emerald-950/80 border-emerald-400/60 text-emerald-200'
                    : isReady
                      ? 'bg-brand-cream text-brand-surface-alt border-brand-cream-bright'
                      : 'bg-brand-surface-alt/70 border-brand-cream/30 text-brand-cream'
              }`}
            >
              {isSuccess || isReady ? (
                <CheckCircle2 className="w-3 h-3" />
              ) : isError ? (
                <Lock className="w-3 h-3" />
              ) : (
                <Sparkles className="w-3 h-3" />
              )}
              <span>
                {isError
                  ? 'DENEGADO'
                  : isSuccess
                    ? 'EMITIDO'
                    : isReady
                      ? 'LISTO'
                      : `${Math.round(progress * 100)}% SYNC`}
              </span>
            </div>
          </div>

          {/* Fila de Riot ID +Correo / Torneo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <div
              className={`rounded-lg p-2.5 bg-black/45 border transition-colors ${
                focusedField === 'riot_id'
                  ? 'border-brand-cream/70'
                  : 'border-white/10'
              }`}
            >
              <div className="text-[9px] font-mono uppercase tracking-[0.22em] text-brand-cream-muted">
                {mode === 'register' ? 'VÍNCULO RIOT GAMES' : 'CORREO VERIFICADO'}
              </div>
              {mode === 'register' ? (
                <div className="mt-1 flex items-center gap-1.5 truncate">
                  <span
                    className={`text-xs font-bold truncate ${
                      parsedRiot.hasCustom
                        ? 'text-brand-cream-bright'
                        : 'text-brand-cream-muted/45'
                    }`}
                  >
                    {parsedRiot.gameName}
                  </span>
                  <span className="px-1.5 py-0.5 text-[9px] font-mono font-black rounded bg-brand-surface border border-brand-cream/30 text-brand-cream shrink-0">
                    #{parsedRiot.tagLine}
                  </span>
                </div>
              ) : (
                <div className="mt-1 text-xs font-mono truncate text-brand-cream-bright">
                  {email.trim() || 'pendiente@pde.gg'}
                </div>
              )}
            </div>

            <div className="rounded-lg p-2.5 bg-black/45 border border-white/10">
              <div className="text-[9px] font-mono uppercase tracking-[0.22em] text-brand-cream-muted">
                FORMATO // CUPO
              </div>
              <div className="mt-1 flex items-center justify-between gap-1">
                <span className="text-xs font-bold text-brand-cream-bright truncate">
                  {torneoNombre || 'ELIMINACIÓN BO1'}
                </span>
                <span className="text-[10px] font-mono font-bold text-brand-cream shrink-0">
                  {aprobados}/{maxEquipos}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Pie de tarjeta: Blindaje de clave + barra de sincronización */}
        <div className="relative z-10 pt-3 border-t border-white/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-3.5 h-3.5 text-brand-cream-muted" />
            <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-brand-cream-muted">
              {mode === 'recover'
                ? 'ENLACE CIFRADO SUPABASE'
                : `CLAVE: ${ARMOR_LABELS[passwordScore] ?? ARMOR_LABELS[0]}`}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {[1, 2, 3, 4].map((seg) => {
              const lit =
                mode === 'register'
                  ? seg <= passwordScore
                  : seg <= Math.ceil(progress * 4)
              return (
                <span
                  key={seg}
                  className={`h-1.5 w-4 rounded-sm transition-all ${
                    lit
                      ? 'bg-brand-cream shadow-[0_0_8px_rgba(245,240,235,0.65)]'
                      : 'bg-white/10'
                  }`}
                />
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
