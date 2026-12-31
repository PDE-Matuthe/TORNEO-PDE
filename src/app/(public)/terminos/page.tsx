import Link from 'next/link'
import { ArrowLeft, FileText } from 'lucide-react'

export const metadata = {
  title: 'Condiciones del Servicio — Torneo PDE',
  description: 'Condiciones de uso y reglamento general de Punilla Deers Esports (copapde.com.ar).',
}

export default function TerminosPage() {
  return (
    <main className="min-h-screen bg-[#050203] text-brand-cream px-4 sm:px-6 pt-28 pb-20">
      <div className="max-w-3xl mx-auto space-y-6 bg-[#110809]/85 backdrop-blur-xl border border-brand-cream/25 clip-slash p-6 sm:p-10 shadow-2xl">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-brand-cream-muted hover:text-brand-cream-bright"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Volver al inicio
        </Link>

        <header className="space-y-2 border-b border-white/10 pb-5">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.25em] text-brand-cream-muted">
            <FileText className="w-3.5 h-3.5 text-brand-cream" />
            <span>Punilla Deers Esports</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl uppercase text-brand-cream-bright leading-none">
            Condiciones del Servicio
          </h1>
          <p className="text-xs font-mono text-brand-cream-muted">
            Última actualización: diciembre 2026 · copapde.com.ar
          </p>
        </header>

        <section className="space-y-4 text-sm text-brand-cream/90 leading-relaxed">
          <p>
            Al acceder a <strong>copapde.com.ar</strong>, crear una cuenta o inscribir un
            equipo en el Torneo PDE, aceptás las siguientes condiciones de uso:
          </p>

          <h2 className="font-display text-2xl uppercase text-brand-cream-bright pt-2">
            1. Inscripciones y Rosters
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-brand-cream-muted">
            <li>
              Cada equipo debe inscribir <strong>5 jugadores titulares obligatorios</strong>{' '}
              y hasta <strong>2 suplentes opcionales</strong>, con Riot ID real y válido.
            </li>
            <li>
              No se permite que un mismo jugador esté inscripto en más de un equipo durante
              la misma edición del torneo.
            </li>
            <li>
              La inscripción solo queda confirmada una vez aprobada por el staff o al
              acreditarse automáticamente el pago mediante Mercado Pago (según modalidad de
              la edición).
            </li>
          </ul>

          <h2 className="font-display text-2xl uppercase text-brand-cream-bright pt-2">
            2. Conducta y Juego Limpio
          </h2>
          <p className="text-brand-cream-muted">
            Todos los participantes deben mantener una conducta respetuosa hacia rivales,
            compañeros y organizadores. El uso de cuentas prestadas, suplantación de
            identidad, scripts o actitudes tóxicas graves puede derivar en la descalificación
            del jugador o del equipo sin derecho a reembolso.
          </p>

          <h2 className="font-display text-2xl uppercase text-brand-cream-bright pt-2">
            3. Contenido y Transmisiones
          </h2>
          <p className="text-brand-cream-muted">
            Los nombres de equipo, logos, estadísticas y partidas del torneo pueden ser
            transmitidos en vivo y difundidos en las redes sociales y canales oficiales de
            Punilla Deers Esports.
          </p>

          <h2 className="font-display text-2xl uppercase text-brand-cream-bright pt-2">
            4. Independencia de Riot Games
          </h2>
          <p className="text-brand-cream-muted">
            Torneo PDE no está respaldado ni afiliado oficialmente a Riot Games, Inc.
            League of Legends y Riot Games son marcas registradas de Riot Games, Inc.
          </p>
        </section>
      </div>
    </main>
  )
}
