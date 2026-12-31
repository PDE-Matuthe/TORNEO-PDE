'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import {
  Calendar,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Shield,
  TicketCheck,
  Trophy,
  UserCheck,
  Video,
} from 'lucide-react'
import { logoutAction } from '@/actions/auth'

interface AdminSidebarProps {
  pendingInscripciones?: number
  paidPendingInscripciones?: number
  pendingClips?: number
  adminName?: string
  torneoNombre?: string | null
}

const NAV_ITEMS = [
  { href: '/admin', tab: 'resumen', label: 'Centro Operativo', icon: LayoutDashboard },
  { href: '/admin?tab=inscripciones', tab: 'inscripciones', label: 'Inscripciones', icon: ClipboardList },
  { href: '/admin?tab=partidas', tab: 'partidas', label: 'Partidas & Bracket', icon: Calendar },
  { href: '/admin?tab=torneos', tab: 'torneos', label: 'Torneos', icon: Trophy },
  { href: '/admin?tab=equipos', tab: 'equipos', label: 'Equipos & Rosters', icon: Shield },
  { href: '/admin?tab=jugadores', tab: 'jugadores', label: 'Jugadores', icon: UserCheck },
  { href: '/admin?tab=clips', tab: 'clips', label: 'Clips', icon: Video },
] as const

export function AdminSidebar({
  pendingInscripciones = 0,
  paidPendingInscripciones = 0,
  pendingClips = 0,
  adminName = 'Staff PDE',
  torneoNombre = null,
}: AdminSidebarProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const activeTabParam = searchParams.get('tab') || 'resumen'

  const isItemActive = (tab: string) => {
    if (pathname === '/admin') {
      return activeTabParam === tab
    }
    if (tab === 'resumen') return false
    return pathname.startsWith(`/admin/${tab}`)
  }

  return (
    <aside className="relative z-20 w-full md:w-[268px] md:min-h-screen md:sticky md:top-0 md:h-screen bg-[#0b0405]/92 backdrop-blur-2xl border-b md:border-b-0 md:border-r border-white/10 flex flex-col shrink-0">
      {/* Cabecera Staff PDE */}
      <div className="p-5 border-b border-white/10 flex items-center justify-between md:justify-start gap-3">
        <Link href="/admin" className="flex items-center gap-3 group min-w-0">
          <img
            src="/images/logo-pde.jpg"
            alt="Punilla Deers Esports"
            className="w-10 h-10 rounded-lg object-cover border border-brand-cream/40 shadow-[0_0_20px_rgba(245,240,235,0.12)] group-hover:scale-105 transition-transform shrink-0"
          />
          <div className="min-w-0">
            <div className="font-display text-xl uppercase leading-none tracking-wide text-brand-cream-bright truncate">
              Staff Console
            </div>
            <div className="text-[9px] font-mono text-brand-cream-muted uppercase tracking-[0.22em] mt-1 truncate">
              Comando PDE // Admin
            </div>
          </div>
        </Link>
      </div>

      {/* Estado rápido del operador */}
      <div className="hidden md:block px-4 py-3 border-b border-white/10 bg-black/30">
        <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider">
          <span className="inline-flex items-center gap-1.5 text-emerald-300 font-bold truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="truncate">{adminName}</span>
          </span>
          <span className="px-1.5 py-0.5 rounded bg-brand-cream/10 border border-brand-cream/25 text-brand-cream text-[9px] shrink-0">
            ADMIN
          </span>
        </div>
        {torneoNombre && (
          <p className="text-[10px] font-mono text-brand-cream-muted/80 truncate mt-1">
            {torneoNombre}
          </p>
        )}
      </div>

      {/* Navegación principal */}
      <nav className="p-3 flex md:flex-col gap-1 overflow-x-auto flex-1">
        {NAV_ITEMS.map((item) => {
          const active = isItemActive(item.tab)
          const Icon = item.icon
          const showBadge = item.tab === 'inscripciones' && pendingInscripciones > 0
          const showClipBadge = item.tab === 'clips' && pendingClips > 0

          return (
            <Link
              key={item.tab}
              href={item.href}
              className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 clip-slash-sm text-xs font-mono font-bold uppercase tracking-wider whitespace-nowrap transition-all ${
                active
                  ? 'bg-brand-cream text-brand-surface-alt shadow-[0_0_20px_rgba(245,240,235,0.2)]'
                  : 'text-brand-cream-muted hover:bg-white/[0.06] hover:text-brand-cream-bright border border-transparent hover:border-white/10'
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </span>

              {showBadge && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[9px] font-mono font-black shrink-0 ${
                    paidPendingInscripciones > 0
                      ? active
                        ? 'bg-emerald-700 text-white'
                        : 'bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 animate-pulse'
                      : active
                        ? 'bg-brand-surface-alt text-brand-cream'
                        : 'bg-amber-500/20 border border-amber-400/40 text-amber-200'
                  }`}
                  title={
                    paidPendingInscripciones > 0
                      ? `${paidPendingInscripciones} con pago aprobado esperando decisión`
                      : `${pendingInscripciones} pendientes`
                  }
                >
                  {pendingInscripciones}
                </span>
              )}

              {showClipBadge && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[9px] font-mono font-black shrink-0 ${
                    active
                      ? 'bg-brand-surface-alt text-brand-cream'
                      : 'bg-amber-500/25 border border-amber-400/50 text-amber-200 animate-pulse'
                  }`}
                  title={`${pendingClips} clips esperando aprobación`}
                >
                  {pendingClips}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Pie con accesos rápidos */}
      <div className="p-3 border-t border-white/10 bg-black/25 flex md:flex-col gap-1.5">
        <Link
          href="/inscripcion"
          className="flex items-center gap-2.5 px-3 py-2 rounded text-[11px] font-mono font-bold uppercase tracking-wider text-brand-cream-muted hover:bg-white/[0.06] hover:text-brand-cream-bright transition-colors whitespace-nowrap"
        >
          <TicketCheck className="w-3.5 h-3.5 shrink-0" />
          <span>Portal Inscripción</span>
        </Link>
        <Link
          href="/"
          className="flex items-center gap-2.5 px-3 py-2 rounded text-[11px] font-mono font-bold uppercase tracking-wider text-brand-cream-muted hover:bg-white/[0.06] hover:text-brand-cream-bright transition-colors whitespace-nowrap"
        >
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          <span>Sitio Público</span>
        </Link>
        <form action={logoutAction} className="md:w-full">
          <button
            type="submit"
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded text-[11px] font-mono font-bold uppercase tracking-wider text-rose-300/90 hover:bg-rose-950/55 hover:text-rose-200 transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span>Cerrar Sesión</span>
          </button>
        </form>
      </div>
    </aside>
  )
}
