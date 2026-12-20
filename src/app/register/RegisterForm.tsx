'use client'

import Link from 'next/link'
import { useActionState, useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Gamepad2,
  Lock,
  Mail,
  ShieldAlert,
  User,
  Zap,
} from 'lucide-react'
import { registerAction, type AuthActionState } from '@/actions/auth'
import { useAuthPortal } from '@/components/auth/AuthPortalContext'

const initialState: AuthActionState = {}

function getPasswordStrength(pass: string): { score: number; label: string; color: string } {
  if (!pass) return { score: 0, label: '', color: 'bg-white/10' }
  let score = 0
  if (pass.length >= 8) score += 1
  if (/[A-Z]/.test(pass) || /[a-z]/.test(pass)) score += 1
  if (/\d/.test(pass)) score += 1
  if (/[^A-Za-z0-9]/.test(pass) || pass.length >= 12) score += 1

  if (score <= 1) return { score: 1, label: 'Débil', color: 'bg-rose-500' }
  if (score === 2) return { score: 2, label: 'Aceptable', color: 'bg-amber-400' }
  if (score === 3) return { score: 3, label: 'Buena', color: 'bg-sky-400' }
  return { score: 4, label: 'Fuerte', color: 'bg-emerald-400' }
}

export function RegisterForm({ redirectTo }: { redirectTo: string }) {
  const [state, formAction, pending] = useActionState(registerAction, initialState)
  const [showPass, setShowPass] = useState(false)
  const [nombreVal, setNombreVal] = useState('')
  const [riotVal, setRiotVal] = useState('')
  const [emailVal, setEmailVal] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [accepted, setAccepted] = useState(false)

  const {
    focusedField,
    setNombre,
    setRiotId,
    setEmail,
    setFocusedField,
    setProgress,
    setPasswordScore,
    setSteps,
    setStatus,
    triggerKeyPulse,
  } = useAuthPortal()

  const strength = useMemo(() => getPasswordStrength(password), [password])
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword
  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword

  const nombreDone = nombreVal.trim().length >= 2
  const riotDone = riotVal.trim().length >= 3
  const emailDone = emailVal.trim().includes('@') && emailVal.trim().includes('.')
  const passDone = password.length >= 8 && passwordsMatch

  useEffect(() => {
    // 4 pilares obligatorios (nombre, email, clave confirmada, términos) + bonus riotId
    let p = 0
    if (nombreDone) p += 0.25
    else if (nombreVal.length > 0) p += 0.1
    if (emailDone) p += 0.25
    else if (emailVal.length > 0) p += 0.1
    if (passDone) p += 0.35
    else if (password.length >= 4) p += 0.15
    if (accepted) p += 0.15

    setProgress(Math.min(1, p))
    setPasswordScore(strength.score)
    setSteps([
      {
        code: '01',
        label: 'ID',
        done: nombreDone,
        active: focusedField === 'nombre',
      },
      {
        code: '02',
        label: 'RIOT',
        done: riotDone,
        active: focusedField === 'riot_id',
      },
      {
        code: '03',
        label: 'MAIL',
        done: emailDone,
        active: focusedField === 'email',
      },
      {
        code: '04',
        label: 'CLAVE',
        done: passDone,
        active: focusedField === 'password' || focusedField === 'confirm_password',
      },
    ])
  }, [
    nombreVal,
    riotVal,
    emailVal,
    password,
    accepted,
    nombreDone,
    riotDone,
    emailDone,
    passDone,
    strength.score,
    focusedField,
    setProgress,
    setPasswordScore,
    setSteps,
  ])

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

  const readyToForge = nombreDone && emailDone && passDone && accepted

  return (
    <form action={formAction} className="space-y-3.5">
      <input type="hidden" name="redirectTo" value={redirectTo} />

      {state.error && (
        <div className="p-3 rounded bg-rose-950/70 border border-rose-500/60 text-rose-100 text-xs font-medium flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      {state.success && (
        <div className="p-3 rounded bg-emerald-950/70 border border-emerald-500/60 text-emerald-100 text-xs font-medium flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>{state.success}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-brand-cream-muted mb-1.5">
            [01] Apodo de Capitán *
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-brand-cream-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              name="nombre"
              required
              minLength={2}
              value={nombreVal}
              onFocus={() => setFocusedField('nombre')}
              onBlur={() => setFocusedField(null)}
              onChange={(e) => {
                setNombreVal(e.target.value)
                setNombre(e.target.value)
              }}
              placeholder="Ej: SantiGG"
              className="w-full bg-black/55 border border-white/15 focus:border-brand-cream focus:shadow-[0_0_18px_rgba(225,217,212,0.16)] rounded pl-9 pr-3 py-2.5 text-sm text-brand-cream-bright placeholder:text-brand-cream-muted/35 focus:outline-none transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-brand-cream-muted mb-1.5">
            [02] Riot ID <span className="opacity-60">(opc.)</span>
          </label>
          <div className="relative">
            <Gamepad2 className="w-4 h-4 text-brand-cream-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              name="riot_id"
              value={riotVal}
              onFocus={() => setFocusedField('riot_id')}
              onBlur={() => setFocusedField(null)}
              onChange={(e) => {
                setRiotVal(e.target.value)
                setRiotId(e.target.value)
              }}
              placeholder="Invocador#LAS"
              className="w-full bg-black/55 border border-white/15 focus:border-brand-cream focus:shadow-[0_0_18px_rgba(225,217,212,0.16)] rounded pl-9 pr-3 py-2.5 text-sm text-brand-cream-bright placeholder:text-brand-cream-muted/35 focus:outline-none transition-all"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-brand-cream-muted mb-1.5">
          [03] Correo Electrónico *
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
            placeholder="capitan@tuequipo.com"
            className="w-full bg-black/55 border border-white/15 focus:border-brand-cream focus:shadow-[0_0_18px_rgba(225,217,212,0.16)] rounded pl-10 pr-4 py-2.5 text-sm text-brand-cream-bright placeholder:text-brand-cream-muted/35 focus:outline-none transition-all"
          />
        </div>
      </div>

      <div>
        <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-brand-cream-muted mb-1.5">
          [04] Contraseña de Blindaje *
        </label>
        <div className="relative">
          <Lock className="w-4 h-4 text-brand-cream-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type={showPass ? 'text' : 'password'}
            name="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onFocus={() => setFocusedField('password')}
            onBlur={() => setFocusedField(null)}
            onChange={(e) => {
              setPassword(e.target.value)
              triggerKeyPulse()
            }}
            placeholder="Mínimo 8 caracteres"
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

        {password.length > 0 && (
          <div className="mt-2 space-y-1">
            <div className="grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((bar) => (
                <div
                  key={bar}
                  className={`h-1 rounded-full transition-colors ${
                    bar <= strength.score ? strength.color : 'bg-white/10'
                  }`}
                />
              ))}
            </div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-brand-cream-muted flex justify-between">
              <span>Blindaje: {strength.label}</span>
              <span>{password.length >= 8 ? '8+ chars ✓' : `${password.length}/8`}</span>
            </div>
          </div>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-brand-cream-muted">
            Confirmar Contraseña *
          </label>
          {passwordsMatch && (
            <span className="text-[10px] font-mono font-bold text-emerald-300">
              Sincronizadas ✓
            </span>
          )}
          {passwordsMismatch && (
            <span className="text-[10px] font-mono font-bold text-rose-300">
              No coinciden
            </span>
          )}
        </div>
        <div className="relative">
          <Lock className="w-4 h-4 text-brand-cream-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type={showPass ? 'text' : 'password'}
            name="confirm_password"
            autoComplete="new-password"
            required
            minLength={8}
            value={confirmPassword}
            onFocus={() => setFocusedField('confirm_password')}
            onBlur={() => setFocusedField(null)}
            onChange={(e) => {
              setConfirmPassword(e.target.value)
              triggerKeyPulse()
            }}
            placeholder="Repetí tu contraseña"
            className={`w-full bg-black/55 border rounded pl-10 pr-4 py-2.5 text-sm text-brand-cream-bright placeholder:text-brand-cream-muted/35 focus:outline-none transition-all ${
              passwordsMismatch
                ? 'border-rose-500/70 focus:border-rose-400'
                : passwordsMatch
                  ? 'border-emerald-500/60 focus:border-emerald-400'
                  : 'border-white/15 focus:border-brand-cream'
            }`}
          />
        </div>
      </div>

      <label className="flex items-start gap-2.5 text-[11px] text-brand-cream-muted cursor-pointer select-none pt-1">
        <input
          type="checkbox"
          name="accept_terms"
          required
          checked={accepted}
          onChange={(e) => {
            setAccepted(e.target.checked)
            triggerKeyPulse()
          }}
          className="mt-0.5 rounded border-white/20 bg-black/55 accent-[#e1d9d4]"
        />
        <span>
          Acepto el reglamento competitivo oficial de{' '}
          <strong className="text-brand-cream">Punilla Deers Esports</strong>.
        </span>
      </label>

      <button
        type="submit"
        disabled={pending}
        className={`w-full group pde-shimmer-card disabled:opacity-50 font-black uppercase tracking-[0.22em] text-xs sm:text-sm py-3.5 clip-slash-sm inline-flex items-center justify-center gap-2.5 transition-all mt-1 ${
          readyToForge
            ? 'bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt shadow-[0_0_28px_rgba(245,240,235,0.34)] hover:-translate-y-0.5'
            : 'bg-brand-cream/85 hover:bg-brand-cream text-brand-surface-alt shadow-lg'
        }`}
      >
        <Zap className="w-4 h-4" />
        <span>
          {pending
            ? 'FORJANDO CREDENCIAL...'
            : readyToForge
              ? 'LOCK IN // EMITIR CREDENCIAL'
              : 'CREAR CUENTA OFICIAL'}
        </span>
        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </button>

      <p className="text-center text-xs text-brand-cream-muted pt-1">
        ¿Ya tenés credencial?{' '}
        <Link
          href={
            redirectTo
              ? `/login?redirectTo=${encodeURIComponent(redirectTo)}`
              : '/login'
          }
          className="text-brand-cream-bright font-bold hover:underline"
        >
          Iniciá sesión
        </Link>
      </p>
    </form>
  )
}
