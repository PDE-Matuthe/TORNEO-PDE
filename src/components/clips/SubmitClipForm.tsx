'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'
import { CheckCircle2, Lock, Send, ShieldAlert, UploadCloud, X } from 'lucide-react'
import { submitClipAction, type ClipActionState } from '@/actions/clips'

const initialState: ClipActionState = {}

interface SubmitClipFormProps {
  isAuthenticated: boolean
  defaultHandle?: string
}

export function SubmitClipForm({
  isAuthenticated,
  defaultHandle = '',
}: SubmitClipFormProps) {
  const [open, setOpen] = useState(false)
  const [state, formAction, isPending] = useActionState(
    submitClipAction,
    initialState
  )

  if (!isAuthenticated) {
    return (
      <div className="bg-[#110809]/85 border border-brand-cream/25 clip-slash p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Lock className="w-5 h-5 text-brand-cream shrink-0" />
          <div className="text-xs sm:text-sm text-brand-cream-muted">
            <strong className="text-brand-cream-bright">¿Querés subir tu clip?</strong>{' '}
            Iniciá sesión o creá tu cuenta para enviarlo a revisión del staff.
          </div>
        </div>
        <Link
          href="/login?redirectTo=/clips"
          className="bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt font-black uppercase tracking-wider text-xs px-5 py-2.5 clip-slash-sm shrink-0 text-center transition-colors"
        >
          Iniciar sesión
        </Link>
      </div>
    )
  }

  return (
    <div className="bg-[#110809]/85 border border-brand-cream/30 clip-slash p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <UploadCloud className="w-5 h-5 text-brand-cream shrink-0" />
          <div>
            <h2 className="font-display text-2xl uppercase text-brand-cream-bright leading-none">
              Subí tu clip
            </h2>
            <p className="text-[11px] font-mono text-brand-cream-muted mt-0.5">
              Se envía a revisión del Admin antes de aparecer en el muro público.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt font-black uppercase tracking-wider text-xs px-4 py-2.5 clip-slash-sm transition-colors"
        >
          {open ? (
            <>
              <X className="w-3.5 h-3.5" /> Cerrar
            </>
          ) : (
            <>
              <UploadCloud className="w-3.5 h-3.5" /> Enviar clip
            </>
          )}
        </button>
      </div>

      {state.error && (
        <div className="p-3 rounded bg-rose-950/70 border border-rose-500/50 text-xs font-mono text-rose-100 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      {state.success && (
        <div className="p-3 rounded bg-emerald-950/70 border border-emerald-500/50 text-xs font-mono text-emerald-100 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{state.success}</span>
        </div>
      )}

      {open && (
        <form action={formAction} className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-white/10">
          <label className="space-y-1.5 md:col-span-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-brand-cream-muted">
              Título del clip *
            </span>
            <input
              name="titulo"
              type="text"
              required
              minLength={3}
              placeholder="Ej: Pentakill en la final de Copa PDE"
              className="w-full bg-black/60 border border-white/15 focus:border-brand-cream rounded px-3.5 py-2.5 text-sm text-brand-cream-bright focus:outline-none"
            />
          </label>

          <label className="space-y-1.5 md:col-span-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-brand-cream-muted">
              Enlace del clip (TikTok / YouTube Short / Reel) *
            </span>
            <input
              name="url"
              type="url"
              required
              placeholder="https://..."
              className="w-full bg-black/60 border border-white/15 focus:border-brand-cream rounded px-3.5 py-2.5 text-sm text-brand-cream-bright focus:outline-none"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-brand-cream-muted">
              Tu usuario / creador
            </span>
            <input
              name="creador_handle"
              type="text"
              defaultValue={defaultHandle}
              placeholder="@tuusuario"
              className="w-full bg-black/60 border border-white/15 focus:border-brand-cream rounded px-3.5 py-2.5 text-sm text-brand-cream-bright focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1.5">
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-brand-cream-muted">
                Categoría
              </span>
              <select
                name="categoria"
                defaultValue="Copa PDE"
                className="w-full bg-black/60 border border-white/15 focus:border-brand-cream rounded px-3 py-2.5 text-xs font-mono text-brand-cream-bright focus:outline-none"
              >
                <option value="Copa PDE">Copa PDE</option>
                <option value="Graciosos">Graciosos</option>
                <option value="Jugadas">Jugadas</option>
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-brand-cream-muted">
                Plataforma
              </span>
              <select
                name="plataforma"
                defaultValue="TikTok"
                className="w-full bg-black/60 border border-white/15 focus:border-brand-cream rounded px-3 py-2.5 text-xs font-mono text-brand-cream-bright focus:outline-none"
              >
                <option value="TikTok">TikTok</option>
                <option value="Shorts">Shorts</option>
                <option value="Reels">Reels</option>
              </select>
            </label>
          </div>

          <label className="space-y-1.5">
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-brand-cream-muted">
              Vistas actuales reportadas (opcional)
            </span>
            <input
              name="vistas_reportadas"
              type="number"
              min="0"
              defaultValue="0"
              className="w-full bg-black/60 border border-white/15 focus:border-brand-cream rounded px-3.5 py-2.5 text-sm font-mono text-brand-cream-bright focus:outline-none"
            />
          </label>

          <div className="flex items-end justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt font-black uppercase tracking-wider text-xs px-6 py-3 clip-slash-sm disabled:opacity-50 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              {isPending ? 'Enviando...' : 'Enviar para aprobación'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
