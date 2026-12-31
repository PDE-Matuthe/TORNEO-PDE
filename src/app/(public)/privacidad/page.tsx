import Link from 'next/link'
import { ArrowLeft, Shield } from 'lucide-react'

export const metadata = {
  title: 'Política de Privacidad — Torneo PDE',
  description: 'Política de privacidad de Punilla Deers Esports (copapde.com.ar).',
}

export default function PrivacidadPage() {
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
            <Shield className="w-3.5 h-3.5 text-brand-cream" />
            <span>Punilla Deers Esports</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl uppercase text-brand-cream-bright leading-none">
            Política de Privacidad
          </h1>
          <p className="text-xs font-mono text-brand-cream-muted">
            Última actualización: diciembre 2026 · copapde.com.ar
          </p>
        </header>

        <section className="space-y-4 text-sm text-brand-cream/90 leading-relaxed">
          <p>
            En <strong>Punilla Deers Esports (copapde.com.ar)</strong> respetamos la
            privacidad de los jugadores, capitanes y visitantes de nuestros torneos
            comunitarios de League of Legends.
          </p>

          <h2 className="font-display text-2xl uppercase text-brand-cream-bright pt-2">
            1. Datos que recopilamos
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-brand-cream-muted">
            <li>
              <strong className="text-brand-cream">Autenticación:</strong> correo
              electrónico, nombre visible y foto de perfil provistos al registrarte o
              iniciar sesión con Google o Discord (a través de Supabase Auth).
            </li>
            <li>
              <strong className="text-brand-cream">Inscripción de equipos:</strong>{' '}
              nombre del equipo, siglas, provincia/país, datos de contacto del capitán
              (Discord / WhatsApp / Instagram), Riot IDs (`Nick#TAG`), roles y rango
              competitivo informativo de los integrantes.
            </li>
            <li>
              <strong className="text-brand-cream">Pagos:</strong> si corresponde abono
              de inscripción, el pago se procesa directamente mediante Mercado Pago. No
              almacenamos datos de tarjetas ni credenciales bancarias.
            </li>
          </ul>

          <h2 className="font-display text-2xl uppercase text-brand-cream-bright pt-2">
            2. Cómo usamos la información
          </h2>
          <p className="text-brand-cream-muted">
            Utilizamos estos datos únicamente para gestionar tu cuenta, validar el cupo e
            identidad de los equipos inscriptos, coordinar horarios de partidas, mostrar
            llaves, estadísticas y ranking MVP del torneo, y procesar confirmaciones de
            pago.
          </p>

          <h2 className="font-display text-2xl uppercase text-brand-cream-bright pt-2">
            3. Compartición y seguridad
          </h2>
          <p className="text-brand-cream-muted">
            No vendemos ni cedemos tus datos personales a terceros. Los datos públicos del
            torneo se limitan al nombre del equipo, siglas, logo, Riot IDs, resultados y
            estadísticas de partida. Los datos de contacto del capitán solo son accesibles
            para la organización del torneo.
          </p>

          <h2 className="font-display text-2xl uppercase text-brand-cream-bright pt-2">
            4. Eliminación de datos y contacto
          </h2>
          <p className="text-brand-cream-muted">
            Podés actualizar tu perfil en cualquier momento desde{' '}
            <Link href="/perfil" className="text-brand-cream-bright underline">
              /perfil
            </Link>{' '}
            o solicitar la baja de tu cuenta y datos contactando a la organización de
            Punilla Deers Esports a través de nuestros canales oficiales de Discord o
            Instagram.
          </p>
        </section>
      </div>
    </main>
  )
}
