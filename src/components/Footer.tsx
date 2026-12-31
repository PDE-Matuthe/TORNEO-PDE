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
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-brand-surface-alt border border-brand-border text-brand-cream-muted hover:text-brand-cream-bright hover:border-brand-cream transition-all"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true">
                  <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Zm5.25-2.6a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3Z" />
                </svg>
                <span>Instagram</span>
              </a>
              <a
                href="https://www.youtube.com/@nachoflores32"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-brand-surface-alt border border-brand-border text-brand-cream-muted hover:text-brand-cream-bright hover:border-brand-cream transition-all"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true">
                  <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.2C0 8.08 0 12 0 12s0 3.92.5 5.8a3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14C24 15.92 24 12 24 12s0-3.92-.5-5.8ZM9.6 15.6V8.4l6.25 3.6-6.25 3.6Z" />
                </svg>
                <span>YouTube</span>
              </a>
              <a
                href="https://www.twitch.tv/nachopunto2"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-brand-surface-alt border border-brand-border text-brand-cream-muted hover:text-brand-cream-bright hover:border-brand-cream transition-all"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true">
                  <path d="M11.571 4.714h1.715v5.143H11.57V4.714Zm4.715 0H18v5.143h-1.714V4.714ZM6 0 1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0H6Zm14.571 11.143-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714v9.429Z" />
                </svg>
                <span>Twitch</span>
              </a>
              <a
                href="https://kick.com/nachoflores32"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-brand-surface-alt border border-brand-border text-brand-cream-muted hover:text-brand-cream-bright hover:border-brand-cream transition-all"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true">
                  <path d="M3 2h6v6h3V5h3V2h6v6h-3v3h-3v2h3v3h3v6h-6v-3h-3v-3H9v6H3V2Z" />
                </svg>
                <span>Kick</span>
              </a>
              <a
                href="https://www.tiktok.com/@punilladeersesports"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-brand-surface-alt border border-brand-border text-brand-cream-muted hover:text-brand-cream-bright hover:border-brand-cream transition-all"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1Z" />
                </svg>
                <span>TikTok</span>
              </a>
              <a
                href="https://discord.gg/nUKQzKVRrb"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-brand-surface-alt border border-brand-border text-brand-cream-muted hover:text-brand-cream-bright hover:border-brand-cream transition-all"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true">
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
                </svg>
                <span>Discord</span>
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
