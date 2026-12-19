'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { ArrowLeft, CheckCircle2, Mail, Send } from 'lucide-react'
import { recoverPasswordAction, type AuthActionState } from '@/actions/auth'

const initialState: AuthActionState = {}

export function RecoverForm() {
  const [state, formAction, pending] = useActionState(recoverPasswordAction, initialState)

  return (
    <form action={formAction} className="space-y-4">
      {state.error && (
        <div className="p-3 rounded-lg bg-rose-950/50 border border-rose-500/50 text-rose-200 text-xs font-medium">
          {state.error}
        </div>
      )}

      {state.success && (
        <div className="p-3.5 rounded-lg bg-emerald-950/50 border border-emerald-500/50 text-emerald-200 text-xs font-medium flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{state.success}</span>
        </div>
      )}

      <div>
        <label className="block text-[11px] font-mono font-bold uppercase tracking-widest text-brand-cream-muted mb-1.5">
          Correo de tu cuenta
        </label>
        <div className="relative">
          <Mail className="w-4 h-4 text-brand-cream-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            placeholder="invocador@ejemplo.com"
            className="w-full bg-[#120b0c] border border-white/15 rounded-lg pl-10 pr-4 py-2.5 text-sm text-brand-cream-bright placeholder:text-brand-cream-muted/40 focus:outline-none focus:border-brand-cream transition-colors"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full pde-shimmer-card bg-brand-cream hover:bg-brand-cream-bright disabled:opacity-50 text-brand-surface-alt font-black uppercase tracking-widest text-xs sm:text-sm py-3.5 clip-slash-sm inline-flex items-center justify-center gap-2 transition-all shadow-lg"
      >
        <Send className="w-4 h-4" />
        <span>{pending ? 'Enviando...' : 'Enviar Enlace de Recuperación'}</span>
      </button>

      <div className="pt-2 text-center border-t border-white/10">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-cream-muted hover:text-brand-cream-bright transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver a Iniciar Sesión</span>
        </Link>
      </div>
    </form>
  )
}
