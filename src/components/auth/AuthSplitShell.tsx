'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft, ShieldCheck, Target, Users } from 'lucide-react'

interface AuthSplitShellProps {
  mode: 'login' | 'register' | 'recover'
  title: string
  subtitle: string
  redirectTo?: string
  children: React.ReactNode
}

const SHOWCASE_COPY = {
  login: {
    badge: '● ACCESO OFICIAL PDE',
    headlineTop: 'VOLVÉ A',
    headlineOutline: 'LA ARENA',
    headlineAccent: 'DE COMPETENCIA',
    desc: 'Ingresá con tu cuenta para votar en el Bracket, seguir tu inscripción de equipo y gestionar el torneo desde un solo lugar.',
    splash: 'https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Aatrox_0.jpg',
  },
  register: {
    badge: '● NUEVA CUENTA DE INVOCADOR',
    headlineTop: 'ARMÁ TU',
    headlineOutline: 'ESCUADRA',
    headlineAccent: 'Y COMPETÍ',
    desc: 'Creá tu perfil oficial de Punilla Deers Esports para inscribir tu equipo apenas abran los cupos y participar en el Pick’em verificado.',
    splash: 'https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Yasuo_0.jpg',
  },
  recover: {
    badge: '● SEGURIDAD DE CUENTA',
    headlineTop: 'RECUPERÁ',
    headlineOutline: 'TU ACCESO',
    headlineAccent: 'AL TORNEO',
    desc: 'Te enviaremos un enlace seguro a tu correo electrónico para restablecer tu contraseña sin perder tus equipos ni tus predicciones.',
    splash: 'https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Thresh_0.jpg',
  },
} as const

export function AuthSplitShell({
  mode,
  title,
  subtitle,
  redirectTo,
  children,
}: AuthSplitShellProps) {
  const [oauthNotice, setOauthNotice] = useState<string | null>(null)
  const copy = SHOWCASE_COPY[mode]
  const qs = redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ''

  return (
    <div className="min-h-screen bg-brand-obsidian text-brand-cream grid grid-cols-1 lg:grid-cols-12 overflow-x-clip">
      {/* Panel izquierdo cinematográfico */}
      <aside className="hidden lg:flex lg:col-span-6 relative flex-col justify-between p-12 overflow-hidden border-r border-white/10">
        <img
          src={copy.splash}
          alt="Punilla Deers Esports"
          className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-luminosity scale-105 pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-obsidian via-brand-obsidian/80 to-brand-bg/65 pointer-events-none" />
        <div className="absolute inset-0 bg-grid-pde opacity-70 pointer-events-none" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-cream/60 to-transparent animate-glow-line" />

        {/* Marca */}
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <img
              src="/images/logo-pde.jpg"
              alt="Punilla Deers Esports"
              className="w-11 h-11 rounded-lg object-cover border border-brand-cream/40 shadow-lg group-hover:scale-105 transition-transform"
            />
            <div>
              <div className="text-xl font-black italic uppercase tracking-tighter text-brand-cream-bright leading-none">
                PUNILLA DEERS <span className="text-brand-cream/80">ESPORTS</span>
              </div>
              <div className="text-[10px] font-mono uppercase tracking-[0.25em] text-brand-cream-muted mt-1">
                PLATAFORMA OFICIAL DE TORNEO
              </div>
            </div>
          </Link>
        </div>

        {/* Titular principal */}
        <div className="relative z-10 space-y-6 my-auto py-12 animate-slash-in">
          <span className="inline-block px-3.5 py-1 bg-brand-cream text-brand-surface-alt text-[11px] font-mono font-black uppercase tracking-widest clip-slash-sm shadow">
            {copy.badge}
          </span>

          <h2 className="font-display text-6xl xl:text-7xl uppercase tracking-tight leading-[0.88] text-brand-cream-bright">
            <span className="block">{copy.headlineTop}</span>
            <span className="block text-outline-cream">{copy.headlineOutline}</span>
            <span className="block text-brand-cream">{copy.headlineAccent}</span>
          </h2>

          <p className="text-brand-cream-muted text-sm xl:text-base max-w-md leading-relaxed border-l-2 border-brand-cream pl-4">
            {copy.desc}
          </p>
        </div>

        {/* Beneficios clave */}
        <div className="relative z-10 grid grid-cols-1 gap-3">
          <div className="bg-[#160f10]/85 backdrop-blur-md border border-white/10 clip-slash-sm p-4 flex items-start gap-3.5">
            <ShieldCheck className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-brand-cream-bright">
                Inscripción con Control de Cupo y Pago
              </div>
              <p className="text-[11px] text-brand-cream-muted mt-0.5">
                Seguí en vivo si tu pago ya fue aprobado y tu equipo está en espera del staff.
              </p>
            </div>
          </div>

          <div className="bg-[#160f10]/85 backdrop-blur-md border border-white/10 clip-slash-sm p-4 flex items-start gap-3.5">
            <Target className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-brand-cream-bright">
                Pick&apos;em Oficial Verificado
              </div>
              <p className="text-[11px] text-brand-cream-muted mt-0.5">
                Votá directo en el Bracket con tu cuenta única y competí en la tabla de aciertos.
              </p>
            </div>
          </div>

          <div className="bg-[#160f10]/85 backdrop-blur-md border border-white/10 clip-slash-sm p-4 flex items-start gap-3.5">
            <Users className="w-5 h-5 text-sky-300 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-brand-cream-bright">
                Panel de Capitán
              </div>
              <p className="text-[11px] text-brand-cream-muted mt-0.5">
                Cargá el logo de tu escuadra, tus 5 titulares, suplentes y coach técnico.
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Panel derecho: formulario */}
      <main className="lg:col-span-6 relative flex flex-col items-center justify-center px-4 py-10 sm:px-8 bg-brand-obsidian">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-bg/20 via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-cream/40 to-transparent lg:hidden animate-glow-line" />

        <div className="relative z-10 w-full max-w-md mb-6 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5 lg:invisible">
            <img
              src="/images/logo-pde.jpg"
              alt="Torneo PDE"
              className="w-8 h-8 rounded object-cover border border-brand-cream/30"
            />
            <span className="text-sm font-black italic uppercase tracking-tight text-brand-cream-bright">
              PDE ESPORTS
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-brand-cream-muted hover:text-brand-cream-bright transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver al sitio</span>
          </Link>
        </div>

        <div className="relative z-10 w-full max-w-md bg-[#181011] border border-white/10 clip-slash p-6 sm:p-8 shadow-[0_25px_70px_rgba(0,0,0,0.65)] space-y-6 animate-slash-in">
          {/* Switcher Iniciar Sesión / Crear Cuenta */}
          {mode !== 'recover' && (
            <div className="grid grid-cols-2 p-1 bg-[#120b0c] border border-white/10 rounded-xl gap-1">
              <Link
                href={`/login${qs}`}
                className={`py-2 text-center text-xs font-black uppercase tracking-widest rounded-lg transition-all ${
                  mode === 'login'
                    ? 'bg-brand-cream text-brand-surface-alt shadow'
                    : 'text-brand-cream-muted hover:text-brand-cream-bright'
                }`}
              >
                Iniciar Sesión
              </Link>
              <Link
                href={`/register${qs}`}
                className={`py-2 text-center text-xs font-black uppercase tracking-widest rounded-lg transition-all ${
                  mode === 'register'
                    ? 'bg-brand-cream text-brand-surface-alt shadow'
                    : 'text-brand-cream-muted hover:text-brand-cream-bright'
                }`}
              >
                Crear Cuenta
              </Link>
            </div>
          )}

          {/* Encabezado de tarjeta */}
          <div className="space-y-1">
            <h1 className="font-display text-3xl sm:text-4xl uppercase tracking-tight text-brand-cream-bright leading-none">
              {title}
            </h1>
            <p className="text-xs text-brand-cream-muted font-medium">{subtitle}</p>
          </div>

          {/* Botones OAuth (preview visual listo para Supabase Auth) */}
          {mode !== 'recover' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setOauthNotice(
                      'El acceso rápido con Discord se activará al conectar las credenciales OAuth en Supabase.'
                    )
                  }
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-[#5865F2]/15 hover:bg-[#5865F2]/25 border border-[#5865F2]/40 text-xs font-bold text-[#c7ccff] transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                  </svg>
                  <span>Discord</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setOauthNotice(
                      'El acceso rápido con Google se activará al conectar las credenciales OAuth en Supabase.'
                    )
                  }
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-brand-cream transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
                    <path
                      fill="#EA4335"
                      d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z"
                    />
                  </svg>
                  <span>Google</span>
                </button>
              </div>

              {oauthNotice && (
                <div className="p-2.5 rounded-lg bg-[#120b0c] border border-brand-cream/30 text-[11px] text-brand-cream-muted text-center">
                  {oauthNotice}
                </div>
              )}

              <div className="flex items-center gap-3 text-[10px] font-mono font-bold uppercase tracking-widest text-brand-cream-muted/70">
                <div className="h-px bg-white/10 flex-1" />
                <span>o con tu correo</span>
                <div className="h-px bg-white/10 flex-1" />
              </div>
            </div>
          )}

          {children}
        </div>
      </main>
    </div>
  )
}
