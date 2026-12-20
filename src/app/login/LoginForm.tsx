'use client'

import Link from 'next/link'
import { useActionState, useEffect, useState } from 'react'
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldAlert, Zap } from 'lucide-react'
import { loginAction, type AuthActionState } from '@/actions/auth'
import { useAuthPortal } from '@/components/auth/AuthPortalContext'

const initialState: AuthActionState = {}

export function LoginForm({ redirectTo }: { redirectTo: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initialState)
  const [showPass, setShowPass] = useState(false)
  const [emailVal, setEmailVal] = useState('')
  const [passVal, setPassVal] = useState('')

  const {
    focusedField,
    setEmail,
    setFocusedField,
    setProgress,
    setPasswordScore,
    setSteps,
    setStatus,
    triggerKeyPulse,
  } = useAuthPortal()

  const emailValid = emailVal.trim().includes('@') && emailVal.trim().includes('.')
  const passValid = passVal.length >= 6

  useEffect(() => {
    const score = (emailValid ? 0.5 : emailVal.length > 0 ? 0.2 : 0) +
      (passValid ? 0.5 : passVal.length > 0 ? 0.2 : 0)
    setProgress(score)
    setPasswordScore(passValid ? 4 : passVal.length >= 3 ? 2 : 0)
    setSteps([
      {
        code: '01',
        label: 'CORREO',
        done: emailValid,
        active: focusedField === 'email',
      },
      {
        code: '02',
        label: 'CLAVE',
        done: passValid,
        active: focusedField === 'password',
      },
    ])
  }, [emailVal, passVal, emailValid, passValid, focusedField, setProgress, setPasswordScore, setSteps])

  useEffect(() => {
    if (pending) {
      setStatus('submitting')
    } else if (state.error) {
      setStatus('error')
    } else {
      setStatus('idle')
    }
  }, [pending, state.error, setStatus])

  const readyToLock = emailValid && passValid

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="redirectTo" value={redirectTo} />

      {state.error && (
        <div className="p-3 rounded bg-rose-950/70 border border-rose-500/60 text-rose-100 text-xs font-medium flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      <div>
        <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-brand-cream-muted mb-1.5">
          [01] Correo Electrónico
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

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-brand-cream-muted">
            [02] Contraseña
          </label>
          <Link
            href="/recuperar-clave"
            className="text-[11px] font-mono text-brand-cream-muted hover:text-brand-cream-bright transition-colors"
          >
            ¿Olvidaste tu clave?
          </Link>
        </div>
        <div className="relative">
          <Lock className="w-4 h-4 text-brand-cream-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type={showPass ? 'text' : 'password'}
            name="password"
            autoComplete="current-password"
            required
            value={passVal}
            onFocus={() => setFocusedField('password')}
            onBlur={() => setFocusedField(null)}
            onChange={(e) => {
              setPassVal(e.target.value)
              triggerKeyPulse()
            }}
            placeholder="••••••••"
            className="w-full bg-black/55 border border-white/15 focus:border-brand-cream focus:shadow-[0_0_18px_rgba(225,217,212,0.16)] rounded pl-10 pr-11 py-2.5 text-sm text-brand-cream-bright placeholder:text-brand-cream-muted/35 focus:outline-none transition-all"
          />
          <button
            type="button"
            onClick={() => setShowPass((p) => !p)}
            aria-label={showPass ? 'Ocultar contraseña' : 'Ver contraseña'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-cream-muted hover:text-brand-cream-bright transition-colors"
          >
            {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <label className="flex items-center gap-2 text-xs text-brand-cream-muted cursor-pointer select-none pt-0.5">
        <input
          type="checkbox"
          name="remember"
          className="rounded border-white/20 bg-black/55 accent-[#e1d9d4]"
        />
        <span>Mantener terminal autenticada</span>
      </label>

      <button
        type="submit"
        disabled={pending}
        className={`w-full group pde-shimmer-card disabled:opacity-50 font-black uppercase tracking-[0.22em] text-xs sm:text-sm py-3.5 clip-slash-sm inline-flex items-center justify-center gap-2.5 transition-all mt-1 ${
          readyToLock
            ? 'bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt shadow-[0_0_28px_rgba(245,240,235,0.3)] hover:-translate-y-0.5'
            : 'bg-brand-cream/85 hover:bg-brand-cream text-brand-surface-alt shadow-lg'
        }`}
      >
        <Zap className="w-4 h-4" />
        <span>
          {pending
            ? 'SINCRONIZANDO ACCESO...'
            : readyToLock
              ? 'LOCK IN // INGRESAR'
              : 'INGRESAR A MI CUENTA'}
        </span>
        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </button>

      <p className="text-center text-xs text-brand-cream-muted pt-1">
        ¿Todavía no tenés credencial?{' '}
        <Link
          href={
            redirectTo
              ? `/register?redirectTo=${encodeURIComponent(redirectTo)}`
              : '/register'
          }
          className="text-brand-cream-bright font-bold hover:underline"
        >
          Forjá tu cuenta gratis
        </Link>
      </p>
    </form>
  )
}
