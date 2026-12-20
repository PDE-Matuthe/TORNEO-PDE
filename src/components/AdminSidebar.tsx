'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Calendar,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Shield,
  Trophy,
  UserCheck,
} from 'lucide-react'
import { logoutAction } from '@/actions/auth'

export function AdminSidebar() {
  const pathname = usePathname()

  const items = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { href: '/admin/torneos', label: 'Torneos', icon: Trophy, exact: false },
    { href: '/admin/inscripciones', label: 'Inscripciones', icon: ClipboardList, exact: false },
    { href: '/admin/equipos', label: 'Equipos', icon: Shield, exact: false },
    { href: '/admin/jugadores', label: 'Jugadores', icon: UserCheck, exact: false },
    { href: '/admin/partidas', label: 'Partidas', icon: Calendar, exact: false },
  ]

  return (
    <aside className="w-full md:w-64 md:min-h-screen bg-brand-surface border-b md:border-b-0 md:border-r border-brand-border flex flex-col shrink-0">
      <div className="p-5 border-b border-brand-border flex items-center justify-between md:justify-start gap-3">
        <div className="flex items-center gap-3">
          <img
            src="/images/logo-pde.jpg"
            alt="PDE"
            className="w-9 h-9 rounded-md object-cover border border-brand-cream/30"
          />
          <div>
            <div className="text-sm font-black uppercase italic text-brand-cream-bright tracking-tight">
              Panel Admin
            </div>
            <div className="text-[10px] text-brand-cream-muted font-bold uppercase tracking-widest">
              Torneo PDE
            </div>
          </div>
        </div>
      </div>

      <nav className="p-3 flex md:flex-col gap-1 overflow-x-auto flex-1">
        {items.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href)
          const Icon = item.icon

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-bold whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-brand-cream text-brand-surface-alt'
                  : 'text-brand-cream-muted hover:bg-brand-surface-alt hover:text-brand-cream-bright'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="p-3 border-t border-brand-border flex md:flex-col gap-2">
        <Link
          href="/"
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider text-brand-cream-muted hover:bg-brand-surface-alt hover:text-brand-cream-bright"
        >
          <ExternalLink className="w-4 h-4" />
          Ver Sitio Público
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider text-brand-cream hover:bg-brand-surface-alt hover:text-brand-cream-bright"
          >
            <LogOut className="w-4 h-4" />
            Cerrar Sesión
          </button>
        </form>
      </div>
    </aside>
  )
}
