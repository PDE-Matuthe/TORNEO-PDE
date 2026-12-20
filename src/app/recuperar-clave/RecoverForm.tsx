'use client'

import Link from 'next/link'
import { useActionState, useEffect, useState } from 'react'
import { ArrowLeft, CheckCircle2, Mail, Send, ShieldAlert } from 'lucide-react'
import { recoverPasswordAction, type AuthActionState } from '@/actions/auth'
import { useAuthPortal } from '@/components/auth/AuthPortalContext'

const initialState: AuthActionState = {}

export function RecoverForm() {
  const [state, formAction, pending] = useActionState(recoverPasswordAction, initialState)
  const [emailVal, setEmailVal] = useState('')

  const {
    focusedField,
    setEmail,
    setFocusedField,
    setProgress,
    setSteps,
    setStatus,
  } = useAuthPortal()

  const emailValid = emailVal.trim().includes('@') && emailVal.trim().includes('.')

  useEffect(() => {
    setProgress(emailValid ? 1 : emailVal.length > 0 ? 0.45 : 0)
    setSteps([
      {
        code: '01',
        label: 'CORREO DE RESCATE',
        done: emailValid,
        active: focusedField === 'email',
      },
    ])
  }, [emailVal, emailValid, focusedField, setProgress, setSteps])

  useEffect(() => {
    if (pending) {
      setStatus('submitting')
    } else if (state.error) {
      setStatus('error')
    } else if (state.success) {
      setStatus('success')
    } else {
      setStatus('idle')
    }
  }, [pending, state.error, state.success, setStatus])

  return (
    <form action={formAction} className="space-y-4">
      {state.error && (
        <div className="p-3 rounded bg-rose-950/70 border border-rose-500/60 text-rose-100 text-xs font-medium flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      {state.success && (
        <div className="p-3.5 rounded bg-emerald-950/70 border border-emerald-500/60 text-emerald-100 text-xs font-medium flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>{state.success}</span>
        </div>
      )}

      <div>
        <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-brand-cream-muted mb-1.5">
          [01] Correo de tu cuenta
        </label>
        <div className="relative">
          <Mail className="w-4 h-4 text-brand-cream-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            value={emailVal}
            onFocus={() => setFocusedField('email')}
            onBlur={() => setFocusedField(null)}
            onChange={(e) => {
              setEmailVal(e.target.value)
              setEmail(e.target.value)
            }}
            placeholder="capitan@escuadra.com"
            className="w-full bg-black/55 border border-white/15 focus:border-brand-cream focus:shadow-[0_0_18px_rgba(225,217,212,0.16)] rounded pl-10 pr-4 py-2.5 text-sm text-brand-cream-bright placeholder:text-brand-cream-muted/35 focus:outline-none transition-all"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full pde-shimmer-card bg-brand-cream hover:bg-brand-cream-bright disabled:opacity-50 text-brand-surface-alt font-black uppercase tracking-[0.2em] text-xs sm:text-sm py-3.5 clip-slash-sm inline-flex items-center justify-center gap-2 transition-all shadow-lg"
      >
        <Send className="w-4 h-4" />
        <span>{pending ? 'ENVIANDO LLAVE...' : 'ENVIAR ENLACE DE RESCATE'}</span>
      </button>

      <div className="pt-2 text-center border-t border-white/10">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-brand-cream-muted hover:text-brand-cream-bright transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver a Iniciar Sesión</span>
        </Link>
      </div>
    </form>
  )
}
