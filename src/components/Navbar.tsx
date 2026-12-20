'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Crown, LogOut, Menu, Settings, User, X } from 'lucide-react'
import { logoutAction } from '@/actions/auth'

export interface NavbarUser {
  email: string
  nombre: string
  isAdmin: boolean
}

export function Navbar({ user = null }: { user?: NavbarUser | null }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolledHome, setScrolledHome] = useState(false)

  const isHome = pathname === '/'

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

        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between px-4 py-4 md:px-6">
          <Link href="/" className="flex items-center gap-3 group">
            <img
              src="/images/logo-pde.jpg"
              alt="Punilla Deers Esports"
              className={`w-9 h-9 rounded-md object-cover border transition-opacity duration-500 ${
                isTransparentIntro
                  ? 'border-brand-cream/20 opacity-80'
                  : 'border-brand-cream/30 opacity-100'
              }`}
            />
            <span className="text-xl md:text-2xl font-black italic text-brand-cream-bright tracking-tighter uppercase">
              PUNILLA DEERS{' '}
              <span className="text-brand-cream/80 group-hover:text-brand-cream-bright transition-colors">
                ESPORTS
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="inline-flex items-center p-2 w-10 h-10 justify-center text-brand-cream-muted rounded-lg md:hidden hover:bg-brand-surface-alt hover:text-brand-cream-bright focus:outline-none focus:ring-2 focus:ring-brand-cream"
            aria-label="Abrir menú"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className={`${open ? 'block' : 'hidden'} w-full md:block md:w-auto`}>
            <ul className="font-bold flex flex-col p-4 md:p-0 mt-4 border border-brand-border rounded-lg bg-brand-surface-alt md:flex-row md:space-x-6 md:mt-0 md:border-0 md:bg-transparent items-center gap-2 md:gap-0">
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
                <>
                  <li>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-brand-obsidian/70 border border-brand-cream/20 text-[11px] font-mono font-bold text-brand-cream-bright">
                      <User className="w-3.5 h-3.5 text-brand-cream" />
                      <span className="max-w-[120px] truncate">{user.nombre}</span>
                    </span>
                  </li>
                  {user.isAdmin && (
                    <li>
                      <Link
                        href="/admin"
                        onClick={() => setOpen(false)}
                        className="py-2 px-3 text-brand-cream-muted hover:text-brand-cream-bright md:p-0 transition-colors inline-flex items-center gap-1 text-xs uppercase tracking-widest"
                        title="Panel de Administración"
                      >
                        <Settings className="w-4 h-4" />
                        <span className="md:hidden">Admin</span>
                      </Link>
                    </li>
                  )}
                  <li>
                    <form action={logoutAction}>
                      <button
                        type="submit"
                        onClick={() => setOpen(false)}
                        className="py-1.5 px-3 rounded border border-brand-cream/30 hover:border-brand-cream text-brand-cream-muted hover:text-brand-cream-bright text-[11px] font-mono font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Salir</span>
                      </button>
                    </form>
                  </li>
                </>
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
