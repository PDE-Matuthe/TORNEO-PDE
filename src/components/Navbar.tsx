'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import {
  Calendar,
  ClipboardList,
  Crown,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  Trophy,
  User,
  UserCheck,
  UserCog,
  X,
} from 'lucide-react'
import { logoutAction } from '@/actions/auth'

export interface NavbarUser {
  email: string
  nombre: string
  avatarUrl?: string | null
  isAdmin: boolean
}

export function Navbar({ user = null }: { user?: NavbarUser | null }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolledHome, setScrolledHome] = useState(false)
  const menuRef = useRef<HTMLLIElement>(null)

  const isHome = pathname === '/'

  useEffect(() => {
    if (!menuOpen) return
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleKey)
    }
  }, [menuOpen])

  useEffect(() => {
    if (!isHome) {
      setScrolledHome(true)
      return
    }

    const onScroll = () => {
      setScrolledHome(window.scrollY >= 240)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [isHome])

  const isTransparentIntro = isHome && !scrolledHome && !open

  const links = [
    { href: '/', label: 'Inicio' },
    { href: '/calendario', label: 'Calendario' },
    { href: '/equipos', label: 'Equipos' },
    { href: '/inscripcion', label: 'Inscripción' },
  ]

  return (
    <>
      <nav
        className={`fixed w-full z-50 top-0 start-0 border-b transition-all duration-500 ${
          isTransparentIntro
            ? 'bg-black/30 backdrop-blur-sm border-transparent'
            : 'bg-brand-surface/95 backdrop-blur-md border-brand-border shadow-lg shadow-black/30'
        }`}
      >
        <div
          className={`absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-brand-cream/40 to-transparent transition-opacity duration-500 ${
            isTransparentIntro ? 'opacity-0' : 'opacity-100'
          }`}
        />

        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between px-3.5 py-3 md:px-6 md:py-4 gap-2">
          <Link href="/" className="flex items-center gap-2 sm:gap-3 group min-w-0">
            <img
              src="/images/logo-pde.jpg"
              alt="Punilla Deers Esports"
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-md object-cover border transition-opacity duration-500 shrink-0 ${
                isTransparentIntro
                  ? 'border-brand-cream/20 opacity-80'
                  : 'border-brand-cream/30 opacity-100'
              }`}
            />
            <span className="text-base sm:text-xl md:text-2xl font-black italic text-brand-cream-bright tracking-tighter uppercase truncate">
              PUNILLA DEERS{' '}
              <span className="text-brand-cream/80 group-hover:text-brand-cream-bright transition-colors">
                ESPORTS
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="inline-flex items-center p-2 w-10 h-10 justify-center text-brand-cream-muted rounded-lg md:hidden hover:bg-brand-surface-alt hover:text-brand-cream-bright focus:outline-none focus:ring-2 focus:ring-brand-cream shrink-0"
            aria-label="Abrir menú"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className={`${open ? 'block' : 'hidden'} w-full md:block md:w-auto`}>
            <ul className="font-bold flex flex-col p-4 md:p-0 mt-3 md:mt-0 border border-brand-border rounded-lg bg-brand-surface-alt md:flex-row md:space-x-6 md:border-0 md:bg-transparent items-center gap-2 md:gap-0 max-h-[calc(100vh-5rem)] overflow-y-auto md:max-h-none md:overflow-visible">
              {links.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="block py-2 px-3 text-brand-cream-muted uppercase tracking-widest text-xs hover:text-brand-cream-bright md:p-0 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/mvp"
                  onClick={() => setOpen(false)}
                  className="py-2 px-3 text-brand-cream-muted uppercase tracking-widest text-xs hover:text-brand-cream-bright md:p-0 transition-colors flex items-center gap-1.5"
                >
                  <Crown className="w-3.5 h-3.5 text-brand-cream" />
                  MVP
                </Link>
              </li>

              <li className="hidden md:block h-4 w-px bg-brand-cream/20" aria-hidden="true" />

              {user ? (
                <li ref={menuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    aria-expanded={menuOpen}
                    aria-haspopup="menu"
                    title={user.nombre}
                    className={`w-9 h-9 rounded-full overflow-hidden border transition-all flex items-center justify-center bg-brand-obsidian hover:border-brand-cream focus:outline-none focus:ring-2 focus:ring-brand-cream/60 ${
                      menuOpen ? 'border-brand-cream ring-2 ring-brand-cream/30' : 'border-brand-cream/40'
                    }`}
                  >
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.nombre}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-4 h-4 text-brand-cream-bright" />
                    )}
                  </button>

                  {menuOpen && (
                    <div
                      role="menu"
                      className="relative md:absolute mt-3 w-[min(16rem,calc(100vw-3rem))] md:w-64 md:right-0 rounded-xl bg-[#160c0d]/95 backdrop-blur-xl border border-brand-cream/25 shadow-[0_20px_60px_rgba(0,0,0,0.85)] overflow-hidden z-50"
                    >
                      {/* Cabecera de cuenta */}
                      <div className="px-4 py-3 border-b border-white/10 flex items-center gap-3 bg-black/30">
                        <div className="w-10 h-10 rounded-full overflow-hidden border border-brand-cream/40 bg-brand-obsidian flex items-center justify-center shrink-0">
                          {user.avatarUrl ? (
                            <img
                              src={user.avatarUrl}
                              alt={user.nombre}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <User className="w-4 h-4 text-brand-cream-bright" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-black uppercase text-brand-cream-bright truncate">
                            {user.nombre}
                          </div>
                          <div className="text-[10px] font-mono text-brand-cream-muted truncate">
                            {user.email}
                          </div>
                          <span
                            className={`inline-block mt-1 px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase tracking-widest rounded border ${
                              user.isAdmin
                                ? 'bg-amber-950/70 border-amber-400/50 text-amber-300'
                                : 'bg-brand-surface border-brand-cream/25 text-brand-cream'
                            }`}
                          >
                            {user.isAdmin ? 'ADMIN' : 'CAPITÁN'}
                          </span>
                        </div>
                      </div>

                      {/* Opciones de usuario */}
                      <div className="p-1.5 space-y-0.5">
                        <Link
                          href="/perfil"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false)
                            setOpen(false)
                          }}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider text-brand-cream hover:bg-white/10 hover:text-brand-cream-bright transition-colors"
                        >
                          <UserCog className="w-4 h-4 text-brand-cream" />
                          <span>Personalizar Perfil</span>
                        </Link>

                        <Link
                          href="/inscripcion"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false)
                            setOpen(false)
                          }}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider text-brand-cream-muted hover:bg-white/10 hover:text-brand-cream-bright transition-colors"
                        >
                          <ClipboardList className="w-4 h-4" />
                          <span>Mi Inscripción</span>
                        </Link>
                      </div>

                      {/* Funcionalidades de Admin */}
                      {user.isAdmin && (
                        <div className="p-1.5 border-t border-white/10 space-y-0.5">
                          <div className="px-3 pt-1 pb-0.5 text-[9px] font-mono font-bold uppercase tracking-[0.25em] text-amber-300/90">
                            Administración
                          </div>
                          {[
                            { href: '/admin', label: 'Panel Admin', icon: LayoutDashboard },
                            { href: '/admin/torneos', label: 'Torneos', icon: Trophy },
                            { href: '/admin/inscripciones', label: 'Inscripciones', icon: ClipboardList },
                            { href: '/admin/equipos', label: 'Equipos', icon: Shield },
                            { href: '/admin/jugadores', label: 'Jugadores', icon: UserCheck },
                            { href: '/admin/partidas', label: 'Partidas', icon: Calendar },
                          ].map((item) => {
                            const Icon = item.icon
                            return (
                              <Link
                                key={item.href}
                                href={item.href}
                                role="menuitem"
                                onClick={() => {
                                  setMenuOpen(false)
                                  setOpen(false)
                                }}
                                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-bold text-brand-cream-muted hover:bg-brand-cream/15 hover:text-brand-cream-bright transition-colors"
                              >
                                <Icon className="w-3.5 h-3.5 shrink-0" />
                                <span>{item.label}</span>
                              </Link>
                            )
                          })}
                        </div>
                      )}

                      {/* Cerrar sesión */}
                      <div className="p-1.5 border-t border-white/10">
                        <form action={logoutAction}>
                          <button
                            type="submit"
                            role="menuitem"
                            onClick={() => {
                              setMenuOpen(false)
                              setOpen(false)
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider text-rose-300 hover:bg-rose-950/60 hover:text-rose-200 transition-colors"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>Cerrar Sesión</span>
                          </button>
                        </form>
                      </div>
                    </div>
                  )}
                </li>
              ) : (
                <>
                  <li>
                    <Link
                      href="/login"
                      onClick={() => setOpen(false)}
                      className="block py-2 px-3 text-brand-cream-muted uppercase tracking-widest text-xs hover:text-brand-cream-bright md:p-0 transition-colors"
                    >
                      Ingresar
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/register"
                      onClick={() => setOpen(false)}
                      className="bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt px-3.5 py-1.5 clip-slash-sm text-xs font-black uppercase tracking-wider inline-block transition-colors shadow"
                    >
                      Crear Cuenta
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </nav>
      {!isHome && <div className="h-[72px]" />}
    </>
  )
}
