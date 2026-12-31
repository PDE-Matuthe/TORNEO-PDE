'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Loader2, Trash2, X } from 'lucide-react'
import {
  aprobarClipAction,
  deleteClipAction,
  rechazarClipAction,
} from '@/actions/clips'

export function ClipAdminActions({
  clipId,
  estado,
}: {
  clipId: string
  estado: 'PENDIENTE' | 'Aprobado' | 'Récord actual' | 'Ganador' | 'RECHAZADO'
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<string | null>(null)

  const run = (fn: (id: string) => Promise<{ error?: string; success?: string }>) => {
    setFeedback(null)
    startTransition(async () => {
      const res = await fn(clipId)
      if (res.error) setFeedback(res.error)
      else {
        setFeedback(res.success ?? 'Actualizado.')
        router.refresh()
      }
    })
  }

  return (
    <div className="flex flex-col items-end gap-1.5 shrink-0">
      <div className="flex items-center gap-1.5">
        {estado !== 'Aprobado' && estado !== 'Récord actual' && estado !== 'Ganador' && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => run(aprobarClipAction)}
            className="inline-flex items-center gap-1 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 text-[10px] font-mono font-black uppercase px-3 py-1.5 clip-slash-sm disabled:opacity-50"
          >
            {isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
            Aprobar
          </button>
        )}
        {estado !== 'RECHAZADO' && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => run(rechazarClipAction)}
            className="inline-flex items-center gap-1 bg-rose-950/75 hover:bg-rose-800 border border-rose-500/45 text-rose-100 text-[10px] font-mono font-bold uppercase px-2.5 py-1.5 rounded disabled:opacity-50"
          >
            <X className="w-3 h-3" />
            Rechazar
          </button>
        )}
        <button
          type="button"
          disabled={isPending}
          onClick={() => run(deleteClipAction)}
          title="Eliminar clip"
          className="p-1.5 rounded bg-black/55 hover:bg-rose-900/70 border border-white/15 text-brand-cream-muted hover:text-rose-100 disabled:opacity-50"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
      {feedback && (
        <span className="text-[10px] font-mono text-emerald-300">{feedback}</span>
      )}
    </div>
  )
}
