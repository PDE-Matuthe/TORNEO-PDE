'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft, Flame, Loader2, Radio } from 'lucide-react'
import type { AuthTournamentTelemetry } from '@/lib/queries/auth-telemetry'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import {
  AuthPortalProvider,
  useAuthPortal,
  type AuthMode,
} from './AuthPortalContext'
import { CaptainHoloCard } from './CaptainHoloCard'

interface AuthSplitShellProps {
  mode: AuthMode
  title: string
  subtitle: string
  redirectTo?: string
  oauthError?: string
  telemetry?: AuthTournamentTelemetry
  children: React.ReactNode
}

const PORTAL_COPY: Record<
  AuthMode,
  {
    kicker: string
    line1: string
    line2: string
    desc: string
  }
> = {
  login: {
    kicker: 'LA FORJA DEL CAPITÁN // ACCESO OFICIAL',
    line1: 'DESPERTÁ EL',
    line2: 'ESPÍRITU PDE',
    desc: 'Autenticate en la consola oficial para gestionar la inscripción de tu escuadra, seguir la aprobación del staff y votar en el Pick’em.',
  },
  register: {
    kicker: 'TORNEO 32 EQUIPOS // NUEVO REGISTRO',
    line1: 'FORJÁ TU',
    line2: 'CREDENCIAL',
    desc: 'Completá los campos y mirá cómo tu pase oficial de Capitán cobra vida en tiempo real para reservar uno de los 32 lugares de eliminación directa.',
  },
  recover: {
    kicker: 'PROTOCOLO DE SEGURIDAD // RESCATE',
    line1: 'RESTAURÁ TU',
    line2: 'LLAVE DE ACCESO',
    desc: 'Ingresá tu correo verificado para recibir un enlace cifrado y recuperar el mando de tu equipo.',
  },
}

function ConsoleHudHeader({
  mode,
  qs,
  title,
  subtitle,
}: {
  mode: AuthMode
  qs: string
  title: string
  subtitle: string
}) {
  const { progress, steps, status } = useAuthPortal()
  const pct = Math.round(progress * 100)

  return (
    <div className="space-y-4">
      {/* Barra superior de energía / sincronización con el Núcleo 3D */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.25em]">
          <span className="inline-flex items-center gap-1.5 text-brand-cream">
            <Flame
              className={`w-3.5 h-3.5 ${
                status === 'error'
                  ? 'text-rose-400'
                  : pct >= 100
                    ? 'text-emerald-300'
                    : 'text-red-400'
              }`}
            />
            <span>
              {status === 'error'
                ? 'SEÑAL INTERRUMPIDA'
                : pct >= 100
                  ? 'NÚCLEO EN CARGA MÁXIMA'
                  : 'IGNICIÓN DEL PORTAL'}
            </span>
          </span>
          <span className="font-bold text-brand-cream-bright">{pct}%</span>
        </div>

        <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              status === 'error'
                ? 'bg-rose-500'
                : pct >= 100
                  ? 'bg-gradient-to-r from-red-500 via-brand-cream to-brand-cream-bright shadow-[0_0_12px_rgba(245,240,235,0.8)]'
                  : 'bg-gradient-to-r from-[#8f1418] via-red-500 to-brand-cream'
            }`}
            style={{ width: `${Math.max(6, pct)}%` }}
          />
        </div>
      </div>

      {/* Matriz LED de pasos del formulario */}
      {steps.length > 0 && (
        <div
          className="grid gap-1.5"
          style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
        >
          {steps.map((step) => (
            <div
              key={step.code}
              className={`px-2 py-1.5 rounded border text-[9px] font-mono uppercase tracking-wider flex items-center justify-between transition-all ${
                step.done
                  ? 'bg-brand-cream/15 border-brand-cream/55 text-brand-cream-bright'
                  : step.active
                    ? 'bg-[#250a0d] border-red-400/60 text-brand-cream'
                    : 'bg-black/35 border-white/10 text-brand-cream-muted/60'
              }`}
            >
              <span className="truncate">
                {step.code} {step.label}
              </span>
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ml-1 ${
                  step.done
                    ? 'bg-emerald-300 shadow-[0_0_6px_#6ee7b7]'
                    : step.active
                      ? 'bg-red-400 animate-pulse'
                      : 'bg-white/20'
                }`}
              />
            </div>
          ))}
        </div>
      )}

      {/* Selector táctico Login / Register */}
      {mode !== 'recover' && (
        <div className="grid grid-cols-2 p-1 bg-black/55 border border-white/10 clip-slash-sm gap-1">
          <Link
            href={`/login${qs}`}
            className={`py-2.5 text-center text-[11px] font-mono font-black uppercase tracking-[0.2em] clip-slash-sm transition-all ${
              mode === 'login'
                ? 'bg-brand-cream text-brand-surface-alt shadow-lg'
                : 'text-brand-cream-muted hover:text-brand-cream-bright hover:bg-white/5'
            }`}
          >
            Iniciar Sesión
          </Link>
          <Link
            href={`/register${qs}`}
            className={`py-2.5 text-center text-[11px] font-mono font-black uppercase tracking-[0.2em] clip-slash-sm transition-all ${
              mode === 'register'
                ? 'bg-brand-cream text-brand-surface-alt shadow-lg'
                : 'text-brand-cream-muted hover:text-brand-cream-bright hover:bg-white/5'
            }`}
          >
            Crear Cuenta
          </Link>
        </div>
      )}

      {/* Título de consola */}
      <div className="space-y-1 pt-0.5">
        <h1 className="font-display text-3xl sm:text-4xl uppercase tracking-tight text-brand-cream-bright leading-none">
          {title}
        </h1>
        <p className="text-xs text-brand-cream-muted">{subtitle}</p>
      </div>
    </div>
  )
}

function AuthPortalInner({
  mode,
  title,
  subtitle,
  redirectTo,
  oauthError,
  telemetry,
  children,
}: AuthSplitShellProps) {
  const [oauthNotice, setOauthNotice] = useState<string | null>(oauthError || null)
  const [oauthLoading, setOauthLoading] = useState<'discord' | 'google' | null>(null)
  const { setStatus } = useAuthPortal()
  const copy = PORTAL_COPY[mode]
  const qs = redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ''

  const handleOAuthLogin = async (provider: 'discord' | 'google') => {
    setOauthNotice(null)
    const supabase = createSupabaseBrowserClient()
    if (!supabase) {
      setOauthNotice(
        'Configurá NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY (y USE_LOCAL_DB=false) para usar Google o Discord.'
      )
      return
    }

    setOauthLoading(provider)
    setStatus('submitting')

    const callbackUrl = new URL('/auth/callback', window.location.origin)
    if (redirectTo) {
      callbackUrl.searchParams.set('next', redirectTo)
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: callbackUrl.toString(),
      },
    })

    if (error) {
      setOauthLoading(null)
      setStatus('error')
      setOauthNotice(error.message)
    }
  }

  const aprobados = telemetry?.aprobados ?? 0
  const pendientes = telemetry?.pendientes ?? 0
  const maxEquipos = telemetry?.maxEquipos ?? 32
  const cuposRestantes = Math.max(0, maxEquipos - aprobados)
  const fillPct = Math.min(100, Math.round((aprobados / maxEquipos) * 100))

  return (
    <div className="relative min-h-screen bg-[#050203] text-brand-cream flex flex-col justify-between overflow-x-clip">
      {/* 1. ATMÓSFERA DEL BOSQUE NOCTURNO + BRUMA CARMESÍ */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 60% at 32% 46%, rgba(124,18,22,0.46) 0%, rgba(56,8,10,0.28) 45%, rgba(5,2,3,0.98) 80%)',
          }}
        />
        <div className="absolute inset-0 bg-grid-pde opacity-45" />

        {/* Haces de luz volumétrica filtrándose entre los pinos */}
        <div
          className="absolute -top-24 left-[20%] w-44 h-[120vh] blur-2xl origin-top -rotate-[16deg]"
          style={{
            background:
              'linear-gradient(to bottom, rgba(245,240,235,0.09) 0%, rgba(245,240,235,0.02) 55%, transparent 100%)',
          }}
        />
        <div
          className="absolute -top-24 left-[38%] w-52 h-[120vh] blur-2xl origin-top rotate-[8deg]"
          style={{
            background:
              'linear-gradient(to bottom, rgba(180,24,30,0.14) 0%, rgba(116,20,21,0.04) 55%, transparent 100%)',
          }}
        />

        {/* Horizonte de pinos de Punilla en silueta */}
        <svg
          viewBox="0 0 1440 520"
          preserveAspectRatio="xMidYMax slice"
          className="absolute inset-x-0 bottom-0 h-[52vh] w-full opacity-90"
        >
          <path
            d="M0,520 L0,330 L35,285 L52,315 L78,245 L104,295 L130,210 L158,280 L185,235 L212,292 L245,195 L278,278 L312,228 L345,288 L378,205 L408,268 L442,225 L476,282 L515,248 L552,295 L592,262 L630,308 L675,274 L720,315 L765,274 L810,308 L848,262 L888,295 L925,248 L964,282 L998,225 L1032,268 L1062,205 L1095,288 L1128,228 L1162,278 L1195,195 L1228,292 L1255,235 L1282,280 L1310,210 L1336,295 L1362,245 L1388,315 L1405,285 L1440,330 L1440,520 Z"
            fill="#190507"
          />
          <path
            d="M0,520 L0,372 L42,320 L74,358 L112,268 L146,340 L184,238 L220,332 L258,264 L296,342 L338,228 L376,334 L418,260 L458,338 L498,256 L540,328 L585,292 L632,348 L682,318 L720,356 L768,318 L818,348 L862,292 L906,328 L948,256 L988,338 L1028,260 L1068,334 L1108,228 L1148,342 L1186,264 L1224,332 L1262,238 L1298,340 L1334,268 L1372,358 L1406,320 L1440,372 L1440,520 Z"
            fill="#0b0204"
          />
        </svg>

        {/* Niebla baja carmesí */}
        <div
          className="absolute inset-x-0 bottom-0 h-44"
          style={{
            background:
              'linear-gradient(to top, rgba(5,2,3,0.96) 0%, rgba(71,10,11,0.26) 52%, transparent 100%)',
          }}
        />
      </div>

      {/* 2. BARRA SUPERIOR HUD DE TELEMETRÍA REAL DEL TORNEO */}
      <header className="relative z-20 w-full border-b border-white/10 bg-black/40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-3 flex items-center justify-between gap-3">
          <Link href="/" className="inline-flex items-center gap-2.5 sm:gap-3 group min-w-0">
            <img
              src="/images/logo-pde.jpg"
              alt="Punilla Deers Esports"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-md object-cover border border-brand-cream/40 shadow-lg group-hover:scale-105 transition-transform shrink-0"
            />
            <div className="min-w-0">
              <div className="text-sm sm:text-lg font-black italic uppercase tracking-tighter text-brand-cream-bright leading-none truncate">
                PUNILLA DEERS <span className="text-brand-cream/75">ESPORTS</span>
              </div>
              <div className="hidden sm:block text-[9px] font-mono uppercase tracking-[0.28em] text-brand-cream-muted mt-0.5 truncate">
                PORTAL DE CAPITANES // TEMPORADA OFICIAL
              </div>
            </div>
          </Link>

          {/* Medidor real de cupos (X / 32 equipos) conectado a Supabase */}
          <div className="hidden md:flex items-center gap-4 px-4 py-1.5 rounded-lg bg-[#13090b]/85 border border-white/10">
            <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider">
              <Radio className="w-3.5 h-3.5 text-red-400 animate-pulse" />
              <span className="text-brand-cream-muted">
                {telemetry?.torneoNombre || 'CUPO 32 EQUIPOS'}:
              </span>
              <span className="font-black text-brand-cream-bright">
                {aprobados} / {maxEquipos} CONFIRMADOS
              </span>
            </div>

            <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-500 to-brand-cream"
                style={{ width: `${Math.max(8, fillPct)}%` }}
              />
            </div>

            <span className="text-[10px] font-mono uppercase tracking-wider text-brand-cream">
              {pendientes > 0
                ? `${pendientes} EN REVISIÓN`
                : `${cuposRestantes} DISPONIBLES`}
            </span>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-mono font-bold uppercase tracking-wider text-brand-cream hover:text-brand-cream-bright transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver al Inicio</span>
          </Link>
        </div>
      </header>

      {/* 3. COMPOSICIÓN PRINCIPAL: HERO + PASE HOLOGRÁFICO (IZQ) / CONSOLA HUD (DER) */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Columna izquierda: titular + Credencial Holográfica centrados */}
        <section className="lg:col-span-7 flex flex-col justify-center space-y-6 order-2 lg:order-1">
          <div className="space-y-3.5 max-w-xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 bg-brand-surface-alt/90 border border-brand-cream/35 clip-slash-sm text-[10px] font-mono font-bold uppercase tracking-[0.24em] text-brand-cream-bright">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
              <span>{copy.kicker}</span>
            </span>

            <h2 className="font-display text-4xl sm:text-5xl xl:text-6xl uppercase tracking-tight leading-[0.9] text-brand-cream-bright drop-shadow-[0_8px_28px_rgba(0,0,0,0.85)]">
              <span>{copy.line1} </span>
              <span className="text-outline-cream">{copy.line2}</span>
            </h2>

            <p className="text-xs sm:text-sm text-brand-cream/85 max-w-lg leading-relaxed bg-black/45 backdrop-blur-sm px-3.5 py-2.5 border-l-2 border-brand-cream">
              {copy.desc}
            </p>
          </div>

          {/* Credencial Holográfica 3D grabada en tiempo real */}
          <CaptainHoloCard
            torneoNombre={telemetry?.torneoNombre}
            aprobados={aprobados}
            maxEquipos={maxEquipos}
          />
        </section>

        {/* Columna derecha: Monolito táctico esmerilado */}
        <section className="lg:col-span-5 w-full max-w-md mx-auto lg:ml-auto order-1 lg:order-2">
          <div className="relative bg-[#110809]/85 backdrop-blur-2xl border border-brand-cream/25 clip-slash p-6 sm:p-7 shadow-[0_28px_80px_rgba(0,0,0,0.85)] space-y-5">
            {/* Esquinas técnicas estilo broadcast */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-brand-cream/70"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-brand-cream/70"
            />

            <ConsoleHudHeader
              mode={mode}
              qs={qs}
              title={title}
              subtitle={subtitle}
            />

            {children}

            {/* Accesos rápidos OAuth con Google y Discord */}
            {mode !== 'recover' && (
              <div className="pt-2 space-y-2.5 border-t border-white/10">
                <div className="flex items-center gap-3 text-[9px] font-mono font-bold uppercase tracking-[0.25em] text-brand-cream-muted/70">
                  <div className="h-px bg-white/10 flex-1" />
                  <span>o continuar con</span>
                  <div className="h-px bg-white/10 flex-1" />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={oauthLoading !== null}
                    onClick={() => handleOAuthLogin('discord')}
                    className="flex items-center justify-center gap-2 py-2.5 px-3 rounded bg-[#5865F2]/15 hover:bg-[#5865F2]/30 disabled:opacity-50 border border-[#5865F2]/40 text-xs font-bold text-[#d3d7ff] transition-colors"
                  >
                    {oauthLoading === 'discord' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                      </svg>
                    )}
                    <span>Discord</span>
                  </button>

                  <button
                    type="button"
                    disabled={oauthLoading !== null}
                    onClick={() => handleOAuthLogin('google')}
                    className="flex items-center justify-center gap-2 py-2.5 px-3 rounded bg-white/5 hover:bg-white/15 disabled:opacity-50 border border-white/15 text-xs font-bold text-brand-cream-bright transition-colors"
                  >
                    {oauthLoading === 'google' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" aria-hidden="true">
                        <path
                          fill="#EA4335"
                          d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z"
                        />
                      </svg>
                    )}
                    <span>Google</span>
                  </button>
                </div>

                {oauthNotice && (
                  <div className="p-2.5 rounded bg-rose-950/60 border border-rose-500/40 text-[11px] text-rose-100 text-center">
                    {oauthNotice}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

export function AuthSplitShell(props: AuthSplitShellProps) {
  return (
    <AuthPortalProvider mode={props.mode}>
      <AuthPortalInner {...props} />
    </AuthPortalProvider>
  )
}
