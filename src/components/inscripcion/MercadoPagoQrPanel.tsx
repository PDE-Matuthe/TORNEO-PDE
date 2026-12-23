'use client'

import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import QRCode from 'qrcode'
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  QrCode,
  RefreshCw,
} from 'lucide-react'
import { formatARS } from '@/lib/inscripciones-constants'
import { regenerarPagoInscripcionAction } from '@/actions/inscripciones'

interface MercadoPagoQrPanelProps {
  inscripcionId: string
  nombreEquipo: string
  montoARS: number
  qrData: string | null
  initPoint: string | null
}

export function MercadoPagoQrPanel({
  inscripcionId,
  nombreEquipo,
  montoARS,
  qrData,
  initPoint,
}: MercadoPagoQrPanelProps) {
  const router = useRouter()
  const [qrImageUrl, setQrImageUrl] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [regenerating, startRegen] = useTransition()

  // Generar imagen QR nítida en cliente a partir del payload real de Mercado Pago
  useEffect(() => {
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
      .then((url) => {
        if (active) setQrImageUrl(url)
      })
      .catch(() => {
        if (active) setQrImageUrl(null)
      })

    return () => {
      active = false
    }
  }, [qrData, initPoint])

  // Auto-consulta cada 5s para aprobar la pantalla en vivo apenas llega el webhook
  useEffect(() => {
    const interval = window.setInterval(async () => {
      try {
        const res = await fetch(`/api/inscripciones/${inscripcionId}/status`, {
          cache: 'no-store',
        })
        if (!res.ok) return
        const data = (await res.json()) as { estado?: string }
        if (data.estado === 'APROBADO') {
          window.clearInterval(interval)
          router.refresh()
        }
      } catch {
        // Reintenta en el próximo ciclo
      }
    }, 5000)

    return () => window.clearInterval(interval)
  }, [inscripcionId, router])

  const handleManualCheck = async () => {
    setChecking(true)
    setStatusMsg(null)
    try {
      const res = await fetch(`/api/inscripciones/${inscripcionId}/status`, {
        cache: 'no-store',
      })
      if (res.ok) {
        const data = (await res.json()) as { estado?: string }
        if (data.estado === 'APROBADO') {
          router.refresh()
          return
        }
        setStatusMsg('Todavía no se acreditó el pago. Apenas se confirme se actualiza solo.')
      }
    } finally {
      setChecking(false)
    }
  }

  const handleRegenerate = () => {
    setStatusMsg(null)
    startRegen(async () => {
      const res = await regenerarPagoInscripcionAction(inscripcionId)
      if (res.error) {
        setStatusMsg(res.error)
      } else {
        router.refresh()
      }
    })
  }

  return (
    <section className="bg-[#160a0c] border border-brand-cream/40 clip-slash p-6 sm:p-7 shadow-2xl">
      <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6 items-center">
        {/* Código QR dinámico */}
        <div className="flex flex-col items-center justify-center">
          <div className="w-[220px] h-[220px] rounded-xl bg-white p-2.5 flex items-center justify-center shadow-[0_0_35px_rgba(245,240,235,0.18)]">
            {qrImageUrl ? (
              <img
                src={qrImageUrl}
                alt={`QR Mercado Pago - ${nombreEquipo}`}
                className="w-full h-full object-contain"
              />
            ) : (
              <QrCode className="w-16 h-16 text-neutral-400 animate-pulse" />
            )}
          </div>
          <span className="mt-2.5 inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.2em] text-brand-cream-muted">
            <Loader2 className="w-3 h-3 animate-spin text-sky-400" />
            Esperando acreditación...
          </span>
        </div>

        {/* Detalles y acciones */}
        <div className="space-y-4">
          <div className="space-y-1">
            <span className="inline-block px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-widest bg-sky-950/70 border border-sky-400/40 text-sky-200 rounded">
              PAGO AUTOMÁTICO // MERCADO PAGO
            </span>
            <h2 className="font-display text-3xl uppercase text-brand-cream-bright leading-tight">
              Confirmá tu cupo: {formatARS(montoARS)}
            </h2>
            <p className="text-xs sm:text-sm text-brand-cream-muted leading-relaxed">
              Escaneá el QR desde tu celular para abonar la inscripción de{' '}
              <strong className="text-brand-cream-bright">{nombreEquipo}</strong>. Apenas se
              acredite el dinero en la cuenta oficial, tu equipo se{' '}
              <strong className="text-emerald-300">aprueba automáticamente</strong>.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {initPoint && (
              <a
                href={initPoint}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#009ee3] hover:bg-[#0089c7] text-white font-black uppercase tracking-wider text-xs px-5 py-3 clip-slash-sm shadow-lg transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Pagar en Mercado Pago</span>
              </a>
            )}

            <button
              type="button"
              onClick={handleManualCheck}
              disabled={checking}
              className="inline-flex items-center gap-2 bg-brand-surface-alt hover:bg-brand-surface border border-brand-cream/40 text-brand-cream-bright font-bold uppercase tracking-wider text-xs px-4 py-3 clip-slash-sm disabled:opacity-50"
            >
              {checking ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              )}
              <span>Ya pagué, verificar</span>
            </button>

            <button
              type="button"
              onClick={handleRegenerate}
              disabled={regenerating}
              className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-brand-cream-muted hover:text-brand-cream-bright px-3 py-2"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${regenerating ? 'animate-spin' : ''}`} />
              <span>Regenerar QR</span>
            </button>
          </div>

          {statusMsg && (
            <p className="text-xs font-mono text-amber-200 bg-amber-950/50 border border-amber-500/30 px-3 py-2 rounded">
              {statusMsg}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
