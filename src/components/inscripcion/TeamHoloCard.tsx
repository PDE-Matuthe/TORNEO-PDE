'use client'

import { useMemo, useRef, useState } from 'react'
import {
  CheckCircle2,
  Clock,
  Fingerprint,
  QrCode,
  Shield,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react'
import type { RolJuego } from '@/lib/inscripciones-constants'

export interface HoloStarterSlot {
  rol: RolJuego
  gameName: string
  tag: string
  rango: string
  valid: boolean
  isDuplicate?: boolean
}

export type TeamHoloPaymentStatus =
  | 'DRAFT'
  | 'PENDING_PAYMENT'
  | 'PAID_WAITING_ADMIN'
  | 'APPROVED'
  | 'REJECTED'

interface TeamHoloCardProps {
  torneoNombre: string
  aprobados: number
  maxEquipos: number
  currentStep: 1 | 2 | 3
  progress: number
  logoPreviewUrl: string | null
  nombreEquipo: string
  siglas: string
  paisProvincia: string
  capitanNombre: string
  discord: string
  starters: HoloStarterSlot[]
  suplentesCount: number
  paymentStatus: TeamHoloPaymentStatus
}

function computeSquadSerial(seed: string): string {
  const clean = seed.trim().toUpperCase()
  if (!clean) return 'PDE-SQD-0000'
  let hash = 2166136261
  for (let i = 0; i < clean.length; i++) {
    hash ^= clean.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  const hex = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0').slice(0, 4)
  return `PDE-SQD-${hex}`
}

function shortRole(rol: RolJuego): string {
  if (rol === 'JUNGLE') return 'JGL'
  if (rol === 'SUPPORT') return 'SUP'
  return rol
}

function shortRank(rango: string): string {
  if (!rango || rango === 'Unranked') return 'UNR'
  if (rango === 'Master') return 'M'
  if (rango === 'Grandmaster') return 'GM'
  if (rango === 'Challenger') return 'CHL'
  const [tier, div] = rango.split(' ')
  const prefix =
    tier === 'Hierro'
      ? 'HIE'
      : tier === 'Bronce'
        ? 'BRO'
        : tier === 'Plata'
          ? 'PLA'
          : tier === 'Oro'
            ? 'ORO'
            : tier === 'Platino'
              ? 'PLT'
              : tier === 'Esmeralda'
                ? 'ESM'
                : tier === 'Diamante'
                  ? 'DIA'
                  : tier.slice(0, 3).toUpperCase()
  return `${prefix}${div ? ` ${div}` : ''}`
}

function rankBadgeTone(rango: string): string {
  if (rango === 'Challenger') return 'text-amber-200 border-amber-300/50 bg-amber-950/60'
  if (rango === 'Grandmaster') return 'text-rose-200 border-rose-400/50 bg-rose-950/60'
  if (rango === 'Master') return 'text-purple-200 border-purple-400/50 bg-purple-950/60'
  if (rango.startsWith('Diamante')) return 'text-sky-200 border-sky-400/45 bg-sky-950/60'
  if (rango.startsWith('Esmeralda')) return 'text-emerald-200 border-emerald-400/45 bg-emerald-950/60'
  if (rango.startsWith('Platino')) return 'text-teal-200 border-teal-400/45 bg-teal-950/60'
  if (rango.startsWith('Oro')) return 'text-yellow-200 border-yellow-400/45 bg-yellow-950/60'
  if (rango.startsWith('Plata')) return 'text-slate-200 border-slate-300/40 bg-slate-900/60'
  if (rango.startsWith('Bronce') || rango.startsWith('Hierro')) {
    return 'text-orange-200 border-orange-400/35 bg-orange-950/50'
  }
  return 'text-brand-cream-muted border-white/10 bg-black/45'
}

export function TeamHoloCard({
  torneoNombre,
  aprobados,
  maxEquipos,
  currentStep,
  progress,
  logoPreviewUrl,
  nombreEquipo,
  siglas,
  paisProvincia,
  capitanNombre,
  discord,
  starters,
  suplentesCount,
  paymentStatus,
}: TeamHoloCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false })

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 16,
      gx: px * 100,
      gy: py * 100,
      hovering: true,
    })
  }

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false })
  }

  const serial = useMemo(
    () => computeSquadSerial(`${nombreEquipo}|${siglas}|${capitanNombre}`),
    [nombreEquipo, siglas, capitanNombre]
  )

  const pct = Math.round(progress * 100)
  const displayName = nombreEquipo.trim() || 'TU ESCUADRA'
  const displaySiglas = siglas.trim().toUpperCase() || 'PDE'
  const validStarters = starters.filter((s) => s.valid && !s.isDuplicate).length

  const statusChip = (() => {
    switch (paymentStatus) {
      case 'APPROVED':
        return {
          label: 'CONFIRMADO',
          icon: CheckCircle2,
          cls: 'bg-emerald-950/85 border-emerald-400/70 text-emerald-200',
        }
      case 'PAID_WAITING_ADMIN':
        return {
          label: 'PAGO APROBADO',
          icon: Clock,
          cls: 'bg-emerald-950/80 border-amber-300/60 text-emerald-200',
        }
      case 'PENDING_PAYMENT':
        return {
          label: 'ESPERA QR',
          icon: QrCode,
          cls: 'bg-sky-950/85 border-sky-400/60 text-sky-200',
        }
      case 'REJECTED':
        return {
          label: 'RECHAZADO',
          icon: ShieldAlert,
          cls: 'bg-rose-950/85 border-rose-400/60 text-rose-200',
        }
      default:
        return {
          label: pct >= 100 ? 'LISTO' : `${pct}% SYNC`,
          icon: pct >= 100 ? CheckCircle2 : Sparkles,
          cls:
            pct >= 100
              ? 'bg-brand-cream text-brand-surface-alt border-brand-cream-bright'
              : 'bg-brand-surface-alt/75 border-brand-cream/30 text-brand-cream',
        }
    }
  })()

  const StatusIcon = statusChip.icon

  const footerLabel = (() => {
    switch (paymentStatus) {
      case 'APPROVED':
        return 'CONFIRMADO EN TORNEO'
      case 'PAID_WAITING_ADMIN':
        return 'PAGO ACREDITADO · EN ESPERA ADMIN'
      case 'PENDING_PAYMENT':
        return 'PENDIENTE DE PAGO QR'
      case 'REJECTED':
        return 'REVISAR OBSERVACIONES DEL ADMIN'
      default:
        return pct >= 100 ? 'ESCUADRA LISTA PARA LOCK IN' : 'BORRADOR EN FORJA'
    }
  })()

  return (
    <div className="perspective-[1200px] w-full max-w-[460px] select-none">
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
        className={`relative rounded-xl overflow-hidden border backdrop-blur-xl p-5 shadow-[0_24px_65px_rgba(0,0,0,0.78)] transition-colors duration-300 ${
          paymentStatus === 'REJECTED'
            ? 'bg-[#1a0608]/90 border-rose-500/70 shadow-rose-950/50'
            : paymentStatus === 'APPROVED' || paymentStatus === 'PAID_WAITING_ADMIN'
              ? 'bg-[#10130f]/90 border-emerald-400/55 shadow-emerald-950/40'
              : pct >= 100
                ? 'bg-[#160b0d]/90 border-brand-cream/70 shadow-brand-bg/40'
                : 'bg-[#100809]/85 border-white/15'
        }`}
      >
        {/* Foil holográfico iridiscente reactivo al cursor */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45 mix-blend-screen transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle at ${tilt.gx.toFixed(1)}% ${tilt.gy.toFixed(1)}%, rgba(245,240,235,0.28) 0%, rgba(180,28,36,0.22) 34%, rgba(56,189,248,0.09) 58%, transparent 78%)`,
          }}
        />

        {/* Patrón diagonal + marca de agua del Ciervo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid-pde opacity-35"
        />
        <img
          src="/images/ciervo-crest.png"
          alt=""
          draggable={false}
          className="pointer-events-none absolute -right-7 -bottom-7 w-48 h-48 object-contain opacity-[0.12] drop-shadow-[0_0_25px_rgba(245,240,235,0.28)]"
        />

        {/* Haz láser de escaneo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-brand-cream/70 to-transparent opacity-55 animate-pulse"
          style={{
            top: `${16 + Math.round((currentStep / 3) * 68)}%`,
            transition: 'top 420ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />

        {/* Cabecera */}
        <div className="relative z-10 flex items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/images/pde-wordmark.svg"
              alt="PDE"
              draggable={false}
              className="h-5 w-auto object-contain shrink-0"
            />
            <span className="h-3.5 w-px bg-white/20 shrink-0" />
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-brand-cream-muted truncate">
              PASE DE ESCUADRA
            </span>
          </div>

          <span className="font-mono text-[10px] font-bold tracking-widest px-2 py-0.5 rounded bg-black/55 border border-white/15 text-brand-cream shrink-0">
            {serial}
          </span>
        </div>

        {/* Identidad del equipo + logo en vivo */}
        <div className="relative z-10 py-4 flex items-center gap-3.5">
          <div className="w-16 h-16 rounded-xl border border-brand-cream/35 bg-black/60 backdrop-blur-md flex items-center justify-center overflow-hidden shrink-0 shadow-[0_0_24px_rgba(245,240,235,0.12)]">
            {logoPreviewUrl ? (
              <img
                src={logoPreviewUrl}
                alt={`Vista previa ${displayName}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="font-display text-2xl tracking-wider text-brand-cream/75">
                {displaySiglas}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[9px] font-mono uppercase tracking-[0.26em] text-brand-cream-muted flex items-center gap-1">
                  <Fingerprint className="w-3 h-3 text-brand-cream shrink-0" />
                  <span className="truncate">{torneoNombre}</span>
                </div>
                <div
                  className={`mt-0.5 font-display text-2xl sm:text-[28px] uppercase tracking-wide leading-none truncate ${
                    nombreEquipo.trim()
                      ? 'text-brand-cream-bright drop-shadow-[0_2px_12px_rgba(245,240,235,0.28)]'
                      : 'text-brand-cream-muted/50'
                  }`}
                >
                  {displayName}
                </div>
              </div>
              <span
                className={`shrink-0 px-2 py-0.5 clip-slash-sm border text-[9px] font-mono font-black uppercase tracking-wider flex items-center gap-1 ${statusChip.cls}`}
              >
                <StatusIcon className="w-2.5 h-2.5 shrink-0" />
                <span>{statusChip.label}</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
              <span className="px-1.5 py-0.5 rounded bg-brand-surface-alt/90 border border-brand-cream/30 text-brand-cream font-bold">
                [{displaySiglas}]
              </span>
              <span className="text-brand-cream-muted truncate">
                {paisProvincia.trim() || 'Región pendiente'}
              </span>
              <span className="text-brand-cream-muted/60">·</span>
              <span className="text-brand-cream/85 font-bold">
                {aprobados}/{maxEquipos} CUPOS
              </span>
            </div>
          </div>
        </div>

        {/* Capitán & Discord */}
        <div className="relative z-10 grid grid-cols-2 gap-2 pb-3">
          <div
            className={`rounded-lg px-2.5 py-2 bg-black/45 border transition-colors ${
              currentStep === 1 ? 'border-brand-cream/40' : 'border-white/10'
            }`}
          >
            <div className="text-[8px] font-mono uppercase tracking-[0.22em] text-brand-cream-muted">
              CAPITÁN
            </div>
            <div className="text-xs font-bold text-brand-cream-bright truncate mt-0.5">
              {capitanNombre.trim() || 'Sin asignar'}
            </div>
          </div>

          <div
            className={`rounded-lg px-2.5 py-2 bg-black/45 border transition-colors ${
              currentStep === 1 ? 'border-brand-cream/40' : 'border-white/10'
            }`}
          >
            <div className="text-[8px] font-mono uppercase tracking-[0.22em] text-brand-cream-muted">
              DISCORD
            </div>
            <div className="text-xs font-mono text-brand-cream-bright truncate mt-0.5">
              {discord.trim() || '@capitan'}
            </div>
          </div>
        </div>

        {/* Grilla de los 5 titulares */}
        <div
          className={`relative z-10 rounded-lg p-2.5 bg-black/45 border transition-colors space-y-1.5 ${
            currentStep === 2 ? 'border-brand-cream/55' : 'border-white/10'
          }`}
        >
          <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-[0.2em]">
            <span className="inline-flex items-center gap-1.5 text-brand-cream-muted">
              <Users className="w-3 h-3 text-brand-cream" />
              <span>ROSTER TITULAR ({validStarters}/5)</span>
            </span>
            <span className="text-brand-cream-muted/80">
              {suplentesCount > 0 ? `+${suplentesCount} SUP.` : '0 SUP.'}
            </span>
          </div>

          <div className="space-y-1">
            {starters.map((slot, idx) => {
              const hasName = slot.gameName.trim().length > 0
              const riotText = hasName
                ? `${slot.gameName.trim()}${slot.tag.trim() ? `#${slot.tag.trim().replace(/^#/, '')}` : ''}`
                : 'Slot disponible'

              return (
                <div
                  key={`${slot.rol}-${idx}`}
                  className={`flex items-center justify-between gap-2 px-2 py-1 rounded border text-[10px] transition-all ${
                    slot.isDuplicate
                      ? 'bg-rose-950/50 border-rose-500/60 text-rose-100'
                      : slot.valid
                        ? 'bg-brand-cream/[0.08] border-brand-cream/30 text-brand-cream-bright'
                        : 'bg-black/30 border-white/5 text-brand-cream-muted/50'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-8 font-mono font-black text-[9px] text-brand-cream shrink-0">
                      {shortRole(slot.rol)}
                    </span>
                    <span className="truncate font-medium">{riotText}</span>
                  </div>

                  <span
                    className={`px-1.5 py-0.5 rounded border font-mono text-[8px] font-bold shrink-0 ${rankBadgeTone(
                      slot.rango
                    )}`}
                  >
                    {shortRank(slot.rango)}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Pie de credencial */}
        <div className="relative z-10 mt-3.5 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 min-w-0">
            <Shield className="w-3.5 h-3.5 text-brand-cream-muted shrink-0" />
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-brand-cream-muted truncate">
              {footerLabel}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0" aria-label="Progreso de pasos">
            {[1, 2, 3].map((stepNum) => {
              const active = stepNum === currentStep
              const done =
                paymentStatus === 'APPROVED' ||
                paymentStatus === 'PAID_WAITING_ADMIN' ||
                stepNum < currentStep ||
                (stepNum === 3 && paymentStatus === 'PENDING_PAYMENT')
              return (
                <span
                  key={stepNum}
                  className={`h-1.5 rounded-sm transition-all ${
                    active ? 'w-6' : 'w-4'
                  } ${
                    done
                      ? 'bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.75)]'
                      : active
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
