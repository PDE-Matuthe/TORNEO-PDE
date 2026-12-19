'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { loginAction, type AuthActionState } from '@/actions/auth'

const initialState: AuthActionState = {}

export function LoginForm({ redirectTo }: { redirectTo: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initialState)
  const [showPass, setShowPass] = useState(false)

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="redirectTo" value={redirectTo} />

      {state.error && (
        <div className="p-3 rounded-lg bg-rose-950/50 border border-rose-500/50 text-rose-200 text-xs font-medium">
          {state.error}
        </div>
      )}

      <div>
        <label className="block text-[11px] font-mono font-bold uppercase tracking-widest text-brand-cream-muted mb-1.5">
          Correo Electrónico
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

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-[11px] font-mono font-bold uppercase tracking-widest text-brand-cream-muted">
            Contraseña
          </label>
          <Link
            href="/recuperar-clave"
            className="text-[11px] font-bold text-brand-cream-muted hover:text-brand-cream-bright transition-colors"
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </div>
        <div className="relative">
          <Lock className="w-4 h-4 text-brand-cream-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type={showPass ? 'text' : 'password'}
            name="password"
            autoComplete="current-password"
            required
            placeholder="••••••••"
            className="w-full bg-[#120b0c] border border-white/15 rounded-lg pl-10 pr-11 py-2.5 text-sm text-brand-cream-bright placeholder:text-brand-cream-muted/40 focus:outline-none focus:border-brand-cream transition-colors"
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
          className="rounded border-white/20 bg-[#120b0c] accent-[#e1d9d4]"
        />
        <span>Mantener sesión iniciada</span>
      </label>

      <button
        type="submit"
        disabled={pending}
        className="w-full group pde-shimmer-card bg-brand-cream hover:bg-brand-cream-bright disabled:opacity-50 text-brand-surface-alt font-black uppercase tracking-widest text-xs sm:text-sm py-3.5 clip-slash-sm inline-flex items-center justify-center gap-2 transition-all shadow-lg mt-2"
      >
        <span>{pending ? 'Verificando...' : 'Ingresar a mi Cuenta'}</span>
        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </button>

      <p className="text-center text-xs text-brand-cream-muted pt-2">
        ¿Todavía no tenés cuenta?{' '}
        <Link
          href={redirectTo ? `/register?redirectTo=${encodeURIComponent(redirectTo)}` : '/register'}
          className="text-brand-cream-bright font-bold hover:underline"
        >
          Registrate gratis
        </Link>
      </p>
    </form>
  )
}
