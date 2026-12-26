'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Loader2, X } from 'lucide-react'
import {
  aprobarInscripcionAction,
  rechazarInscripcionAction,
} from '@/actions/inscripciones'

export function InscripcionAdminActions({
  inscripcionId,
  estado,
}: {
  inscripcionId: string
  estado: 'PENDIENTE_PAGO' | 'PENDIENTE' | 'APROBADO' | 'RECHAZADO'
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<string | null>(null)
  const [isError, setIsError] = useState(false)

  if (estado === 'APROBADO') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-emerald-950/65 border border-emerald-500/45 text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-300">
        <Check className="w-3.5 h-3.5" />
        Aprobado
      </span>
    )
  }

  const handleAprobar = () => {
    setFeedback(null)
    startTransition(async () => {
      const res = await aprobarInscripcionAction(inscripcionId)
      if (res.error) {
        setIsError(true)
        setFeedback(res.error)
      } else {
        setIsError(false)
        setFeedback(res.success ?? 'Aprobado.')
        router.refresh()
      }
    })
  }

  const handleRechazar = () => {
    setFeedback(null)
    const motivo = window.prompt('Motivo del rechazo (opcional):') ?? ''
    startTransition(async () => {
      const res = await rechazarInscripcionAction(inscripcionId, motivo)
      if (res.error) {
        setIsError(true)
        setFeedback(res.error)
      } else {
        setIsError(false)
        setFeedback(res.success ?? 'Rechazado.')
        router.refresh()
      }
    })
  }

  return (
    <div className="flex flex-col items-end gap-2 shrink-0">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleAprobar}
          disabled={isPending}
          className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 text-[11px] font-mono font-black uppercase tracking-wider px-3.5 py-2 clip-slash-sm shadow-[0_0_16px_rgba(16,185,129,0.22)] transition-colors disabled:opacity-50"
        >
          {isPending ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Check className="w-3.5 h-3.5" />
          )}
          Aprobar
        </button>
        <button
          type="button"
          onClick={handleRechazar}
          disabled={isPending}
          className="inline-flex items-center gap-1.5 bg-rose-950/75 hover:bg-rose-800/80 border border-rose-500/50 text-rose-100 text-[11px] font-mono font-bold uppercase tracking-wider px-3 py-2 rounded transition-colors disabled:opacity-50"
        >
          <X className="w-3.5 h-3.5" />
          Rechazar
        </button>
      </div>
      {feedback && (
        <span
          className={`text-[11px] font-mono text-right max-w-[260px] ${
            isError ? 'text-rose-300' : 'text-emerald-300'
          }`}
        >
          {feedback}
        </span>
      )}
    </div>
  )
}
