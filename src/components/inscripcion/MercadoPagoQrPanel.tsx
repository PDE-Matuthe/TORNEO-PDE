'use client'

import Link from 'next/link'
import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import QRCode from 'qrcode'
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  FlaskConical,
  Loader2,
  QrCode,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'
import { formatARS, type InscripcionEstado } from '@/lib/inscripciones-constants'
import {
  regenerarPagoInscripcionAction,
  simularPagoLocalInscripcionAction,
} from '@/actions/inscripciones'

interface MercadoPagoQrPanelProps {
  inscripcionId: string
  nombreEquipo: string
  siglas: string
  montoARS: number
  qrData: string | null
  initPoint: string | null
  estado: InscripcionEstado
  pagadoAt: string | null
  mpPaymentId: string | null
  isLocalDemo?: boolean
}

export function MercadoPagoQrPanel({
  inscripcionId,
  nombreEquipo,
  siglas,
  montoARS,
  qrData,
  initPoint,
  estado,
  pagadoAt,
  mpPaymentId,
  isLocalDemo = false,
}: MercadoPagoQrPanelProps) {
  const router = useRouter()
  const [qrImageUrl, setQrImageUrl] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [regenerating, startRegen] = useTransition()
  const [simulating, startSimulate] = useTransition()

  const isApproved = estado === 'APROBADO'
  const isPaidWaitingAdmin =
    !isApproved && estado !== 'RECHAZADO' && Boolean(pagadoAt || mpPaymentId)
  const isWaitingPayment = estado === 'PENDIENTE_PAGO' && !isPaidWaitingAdmin && !isApproved

  // Generar imagen QR nítida en cliente a partir del payload real o demo local
  useEffect(() => {
    if (!isWaitingPayment) return
    let active = true
    const payload = qrData || initPoint
    if (!payload) {
      setQrImageUrl(null)
      return
    }

    QRCode.toDataURL(payload, {
      width: 280,
      margin: 2,
      color: {
        dark: '#0f0607',
        light: '#ffffff',
      },
    })
      .then((url: string) => {
        if (active) setQrImageUrl(url)
      })
      .catch(() => {
        if (active) setQrImageUrl(null)
      })

    return () => {
      active = false
    }
  }, [qrData, initPoint, isWaitingPayment])

  // Auto-consulta cada 5s mientras espera acreditación o aprobación final del admin
  useEffect(() => {
    if (isApproved || estado === 'RECHAZADO') return

    const interval = window.setInterval(async () => {
      try {
        const res = await fetch(`/api/inscripciones/${inscripcionId}/status`, {
          cache: 'no-store',
        })
        if (!res.ok) return
        const data = (await res.json()) as {
          estado?: string
          pagadoAt?: string | null
          mpPaymentId?: string | null
        }

        const becamePaid =
          isWaitingPayment &&
          (Boolean(data.pagadoAt) ||
            (data.estado === 'PENDIENTE' && Boolean(data.mpPaymentId)))
        const becameApproved = data.estado === 'APROBADO'

        if (becamePaid || becameApproved) {
          window.clearInterval(interval)
          router.refresh()
        }
      } catch {
        // Reintenta en el próximo ciclo
      }
    }, 5000)

    return () => window.clearInterval(interval)
  }, [inscripcionId, isApproved, isWaitingPayment, estado, router])

  const handleManualCheck = async () => {
    setChecking(true)
    setStatusMsg(null)
    setErrorMsg(null)
    try {
      const res = await fetch(`/api/inscripciones/${inscripcionId}/status`, {
        cache: 'no-store',
      })
      if (res.ok) {
        const data = (await res.json()) as {
          estado?: string
          pagadoAt?: string | null
          mpPaymentId?: string | null
        }
        if (
          data.estado === 'APROBADO' ||
          Boolean(data.pagadoAt) ||
          (data.estado === 'PENDIENTE' && Boolean(data.mpPaymentId))
        ) {
          router.refresh()
          return
        }
        setStatusMsg(
          'Todavía no se acreditó el pago. Apenas se confirme se actualiza automáticamente.'
        )
      }
    } finally {
      setChecking(false)
    }
  }

  const handleRegenerate = () => {
    setStatusMsg(null)
    setErrorMsg(null)
    startRegen(async () => {
      const res = await regenerarPagoInscripcionAction(inscripcionId)
      if (res.error) {
        setErrorMsg(res.error)
      } else {
        router.refresh()
      }
    })
  }

  const handleSimulateLocal = () => {
    setStatusMsg(null)
    setErrorMsg(null)
    startSimulate(async () => {
      const res = await simularPagoLocalInscripcionAction(inscripcionId)
      if (res.error) {
        setErrorMsg(res.error)
      } else {
        setStatusMsg(res.success ?? null)
        router.refresh()
      }
    })
  }

  // Estado 3: Inscripción aprobada definitivamente por el Admin
  if (isApproved) {
    return (
      <section className="relative bg-emerald-950/45 border border-emerald-400/55 clip-slash p-6 shadow-[0_0_40px_rgba(16,185,129,0.16)] space-y-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-lg bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6 text-emerald-300" />
          </div>
          <div className="space-y-1.5">
            <span className="inline-block px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-widest bg-emerald-900/70 border border-emerald-400/45 text-emerald-200 rounded">
              CUPO CONFIRMADO // {siglas}
            </span>
            <h3 className="font-display text-2xl sm:text-3xl uppercase text-emerald-100 leading-tight">
              ¡Inscripción aprobada y cupo confirmado!
            </h3>
            <p className="text-xs sm:text-sm text-emerald-100/85 leading-relaxed">
              <strong className="text-white">{nombreEquipo}</strong> ya forma parte oficial
              del torneo.
              {mpPaymentId ? ` Comprobante registrado: #${mpPaymentId}.` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href="/equipos"
            className="inline-flex items-center gap-2 bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-black uppercase tracking-wider text-xs px-5 py-2.5 clip-slash-sm transition-colors"
          >
            <span>Ver equipos confirmados</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>
    )
  }

  // Estado 2: Pago acreditado / aprobado, en espera de la decisión final del Admin
  if (isPaidWaitingAdmin) {
    return (
      <section className="relative bg-[#0c1512]/90 border border-emerald-400/50 clip-slash p-6 shadow-[0_0_38px_rgba(16,185,129,0.14)] space-y-5">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-emerald-300/70"
        />

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-widest bg-emerald-950/90 border border-emerald-400/50 text-emerald-200 rounded">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              PAGO APROBADO {mpPaymentId ? `// COMPROBANTE #${mpPaymentId}` : ''}
            </span>
            <h3 className="font-display text-2xl sm:text-3xl uppercase text-brand-cream-bright leading-tight">
              ¡Pago acreditado! En espera de aprobación del Admin
            </h3>
            <p className="text-xs sm:text-sm text-brand-cream-muted leading-relaxed">
              Ya recibimos la confirmación del pago de{' '}
              <strong className="text-brand-cream-bright">{nombreEquipo}</strong>
              {montoARS > 0 ? ` (${formatARS(montoARS)})` : ''}. El staff de Punilla Deers
              revisará tu roster y logo para otorgar la aprobación final del cupo.
            </p>
          </div>
        </div>

        {/* Checklist de 2 etapas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-emerald-950/60 border border-emerald-400/40">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div className="text-xs">
              <div className="font-mono font-bold uppercase text-emerald-200">
                1. Pago verificado
              </div>
              <div className="text-emerald-100/75 text-[11px]">
                {pagadoAt
                  ? `Acreditado el ${new Date(pagadoAt).toLocaleDateString('es-AR')}`
                  : 'Comprobante registrado'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-amber-950/45 border border-amber-400/40">
            <Clock className="w-5 h-5 text-amber-300 shrink-0 animate-pulse" />
            <div className="text-xs">
              <div className="font-mono font-bold uppercase text-amber-200">
                2. Revisión final del staff
              </div>
              <div className="text-amber-100/75 text-[11px]">
                El admin tiene la decisión final de cupo
              </div>
            </div>
          </div>
        </div>
      </section>
    )
  }

  // Estado 1: QR activo esperando acreditación
  return (
    <section className="relative bg-[#160a0c]/95 border border-brand-cream/40 clip-slash p-5 sm:p-6 shadow-2xl space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-[206px_1fr] gap-5 items-center">
        {/* Código QR dinámico con marco táctico */}
        <div className="flex flex-col items-center justify-center">
          <div className="relative p-2 rounded-xl border border-brand-cream/35 bg-black/45">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-1 -left-1 w-3.5 h-3.5 border-t-2 border-l-2 border-sky-400"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-1 -right-1 w-3.5 h-3.5 border-b-2 border-r-2 border-sky-400"
            />
            <div className="relative w-[184px] h-[184px] rounded-lg bg-white p-2 flex items-center justify-center overflow-hidden shadow-[0_0_32px_rgba(245,240,235,0.18)]">
              {qrImageUrl ? (
                <img
                  src={qrImageUrl}
                  alt={`QR Mercado Pago - ${nombreEquipo}`}
                  className="w-full h-full object-contain"
                />
              ) : (
                <QrCode className="w-14 h-14 text-neutral-400 animate-pulse" />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 h-[2px] bg-sky-500/55 shadow-[0_0_10px_#0ea5e9] animate-pulse top-1/2"
              />
            </div>
          </div>

          <span className="mt-2.5 inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.18em] text-brand-cream-muted">
            <Loader2 className="w-3 h-3 animate-spin text-sky-400" />
            Verificando cada 5s...
          </span>
        </div>

        {/* Detalles y acciones */}
        <div className="space-y-3.5">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-widest bg-sky-950/75 border border-sky-400/45 text-sky-200 rounded">
              <QrCode className="w-3 h-3" />
              {isLocalDemo
                ? 'QR DE PRUEBA // MODO LOCAL'
                : 'PAGO AUTOMÁTICO // MERCADO PAGO'}
            </span>
            <h3 className="font-display text-2xl sm:text-3xl uppercase text-brand-cream-bright leading-tight">
              Aboná {formatARS(montoARS)}
            </h3>
            <p className="text-xs text-brand-cream-muted leading-relaxed">
              Escaneá el QR para abonar la inscripción de{' '}
              <strong className="text-brand-cream-bright">{nombreEquipo}</strong>. Apenas se
              acredite el pago, verás la confirmación aquí y tu equipo pasará a{' '}
              <strong className="text-emerald-300">espera de aprobación final del Admin</strong>.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {initPoint && (
              <a
                href={initPoint}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#009ee3] hover:bg-[#0089c7] text-white font-black uppercase tracking-wider text-[11px] px-4 py-2.5 clip-slash-sm shadow-lg transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Pagar en Mercado Pago</span>
              </a>
            )}

            <button
              type="button"
              onClick={handleManualCheck}
              disabled={checking}
              className="inline-flex items-center gap-2 bg-brand-surface-alt hover:bg-brand-surface border border-brand-cream/40 text-brand-cream-bright font-bold uppercase tracking-wider text-[11px] px-4 py-2.5 clip-slash-sm disabled:opacity-50"
            >
              {checking ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
              )}
              <span>Ya pagué, verificar</span>
            </button>

            {!isLocalDemo && (
              <button
                type="button"
                onClick={handleRegenerate}
                disabled={regenerating}
                className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-brand-cream-muted hover:text-brand-cream-bright px-2.5 py-2"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${regenerating ? 'animate-spin' : ''}`} />
                <span>Regenerar QR</span>
              </button>
            )}
          </div>

          {/* Botón exclusivo de modo de prueba local para testear la transición completa */}
          {isLocalDemo && (
            <div className="pt-1 border-t border-white/10">
              <button
                type="button"
                onClick={handleSimulateLocal}
                disabled={simulating}
                className="inline-flex items-center gap-2 bg-emerald-950/70 hover:bg-emerald-900/75 border border-emerald-400/50 text-emerald-200 font-mono font-bold uppercase tracking-wider text-[11px] px-4 py-2.5 rounded transition-colors disabled:opacity-50"
              >
                {simulating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FlaskConical className="w-3.5 h-3.5 text-emerald-300" />
                )}
                <span>Simular pago acreditado (Modo Local)</span>
              </button>
            </div>
          )}

          {statusMsg && (
            <p className="text-xs font-mono text-amber-200 bg-amber-950/50 border border-amber-500/35 px-3 py-2 rounded">
              {statusMsg}
            </p>
          )}
          {errorMsg && (
            <p className="text-xs font-mono text-rose-200 bg-rose-950/60 border border-rose-500/45 px-3 py-2 rounded">
              {errorMsg}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
