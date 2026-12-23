'use client'

import { useState, useTransition } from 'react'
import { Check, X } from 'lucide-react'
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
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<string | null>(null)
  const [isError, setIsError] = useState(false)

  if (estado === 'APROBADO') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-emerald-400">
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
      }
    })
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleAprobar}
          disabled={isPending}
          className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded disabled:opacity-50"
        >
          <Check className="w-3.5 h-3.5" />
          Aprobar
        </button>
        <button
          type="button"
          onClick={handleRechazar}
          disabled={isPending}
          className="inline-flex items-center gap-1.5 bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded disabled:opacity-50"
        >
          <X className="w-3.5 h-3.5" />
          Rechazar
        </button>
      </div>
      {feedback && (
        <span className={`text-[11px] ${isError ? 'text-rose-400' : 'text-emerald-400'}`}>
          {feedback}
        </span>
      )}
    </div>
  )
}
