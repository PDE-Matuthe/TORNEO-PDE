import Link from 'next/link'
import { Mail } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-brand-surface border-t border-brand-border pt-14 pb-8 relative overflow-hidden mt-auto">
      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-brand-cream/40 to-transparent" />

      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
          <div className="space-y-3">
            <h3 className="text-2xl font-black italic text-brand-cream-bright tracking-tighter uppercase">
              PUNILLA DEERS <span className="text-brand-cream/80">ESPORTS</span>
            </h3>
            <p className="text-brand-cream-muted text-sm leading-relaxed max-w-xs">
              La competencia más prestigiosa del amateurismo.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold uppercase tracking-widest text-xs border-b border-brand-border pb-2 inline-block text-brand-cream-bright">
              Contacto Oficial
            </h4>
            <div>
              <a
                href="mailto:punilladeersesports@gmail.com"
                className="inline-flex items-center gap-3 text-brand-cream-muted hover:text-brand-cream-bright transition-colors group"
              >
                <span className="w-8 h-8 rounded-lg bg-brand-surface-alt flex items-center justify-center border border-brand-border group-hover:border-brand-cream transition-all">
                  <Mail className="w-4 h-4 text-brand-cream" />
                </span>
                <span className="text-sm font-medium">punilladeersesports@gmail.com</span>
              </a>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold uppercase tracking-widest text-xs border-b border-brand-border pb-2 inline-block text-brand-cream-bright">
              Comunidad
            </h4>
            <div className="flex flex-wrap gap-2 text-xs font-bold uppercase tracking-wider">
              <a
                href="https://www.instagram.com/punilladeersesports"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 rounded-lg bg-brand-surface-alt border border-brand-border text-brand-cream-muted hover:text-brand-cream-bright hover:border-brand-cream transition-all"
              >
                Instagram
              </a>
              <a
                href="https://www.youtube.com/@nachoflores32"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 rounded-lg bg-brand-surface-alt border border-brand-border text-brand-cream-muted hover:text-brand-cream-bright hover:border-brand-cream transition-all"
              >
                YouTube
              </a>
              <a
                href="https://www.twitch.tv/nachopunto2"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 rounded-lg bg-brand-surface-alt border border-brand-border text-brand-cream-muted hover:text-brand-cream-bright hover:border-brand-cream transition-all"
              >
                Twitch
              </a>
              <a
                href="https://www.tiktok.com/@punilladeersesports"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 rounded-lg bg-brand-surface-alt border border-brand-border text-brand-cream-muted hover:text-brand-cream-bright hover:border-brand-cream transition-all"
              >
                TikTok
              </a>
              <a
                href="https://discord.gg/nUKQzKVRrb"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 rounded-lg bg-brand-surface-alt border border-brand-border text-brand-cream-muted hover:text-brand-cream-bright hover:border-brand-cream transition-all"
              >
                Discord
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-brand-border pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-brand-cream-muted">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
            <p>&copy; {new Date().getFullYear()} Torneo PDE. Todos los derechos reservados.</p>
            <Link href="/privacidad" className="hover:text-brand-cream-bright underline underline-offset-2">
              Privacidad
            </Link>
            <Link href="/terminos" className="hover:text-brand-cream-bright underline underline-offset-2">
              Términos
            </Link>
          </div>
          <p className="bg-brand-surface-alt px-4 py-2 rounded-full border border-brand-border text-brand-cream">
            Punilla Deers Esports — Edición Oficial
          </p>
        </div>
      </div>
    </footer>
  )
}
