'use client'

import { useActionState, useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { loginAction, type AuthActionState } from '@/actions/auth'

const initialState: AuthActionState = {}

export function LoginForm({ redirectTo }: { redirectTo: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initialState)
  const [showPass, setShowPass] = useState(false)

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="redirectTo" value={redirectTo} />

      {state.error && (
        <div className="p-3 rounded-lg bg-brand-surface-alt border border-brand-cream text-brand-cream-bright text-sm font-medium">
          {state.error}
        </div>
      )}

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-brand-cream-muted mb-2">
          Email Administrador
        </label>
        <input
          type="email"
          name="email"
          required
          placeholder="admin@punilladeers.com"
          className="w-full bg-brand-surface-alt border border-brand-border rounded-lg px-4 py-3 text-brand-cream placeholder:text-brand-cream-muted/50 focus:outline-none focus:border-brand-cream"
        />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-brand-cream-muted mb-2">
          Contraseña
        </label>
        <div className="relative">
          <input
            type={showPass ? 'text' : 'password'}
            name="password"
            required
            placeholder="••••••••"
            className="w-full bg-brand-surface-alt border border-brand-border rounded-lg px-4 py-3 pr-11 text-brand-cream placeholder:text-brand-cream-muted/50 focus:outline-none focus:border-brand-cream"
          />
          <button
            type="button"
            onClick={() => setShowPass((p) => !p)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-cream-muted hover:text-brand-cream-bright"
          >
            {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full bg-brand-cream hover:bg-brand-cream-bright disabled:opacity-50 text-brand-surface-alt font-black uppercase tracking-widest text-sm py-3.5 rounded-lg inline-flex items-center justify-center gap-2 transition shadow-lg"
      >
        <Lock className="w-4 h-4" />
        {pending ? 'Verificando...' : 'Ingresar al Panel'}
      </button>
    </form>
  )
}
