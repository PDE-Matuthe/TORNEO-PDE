import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, BarChart2, Brain, RefreshCw } from 'lucide-react'
import { getEquipoById } from '@/lib/queries/equipos'
import { getJugadoresByEquipo } from '@/lib/queries/jugadores'

export const dynamic = 'force-dynamic'

export default async function EquipoDetallePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const equipo = await getEquipoById(id)
  if (!equipo) notFound()

  const jugadores = await getJugadoresByEquipo(id)
  const titulares = jugadores.filter((j) => j.tipo_rol === 'TITULAR')
  const suplentes = jugadores.filter((j) => j.tipo_rol === 'SUPLENTE')
  const staff = jugadores.filter((j) => j.tipo_rol === 'COACH' || j.tipo_rol === 'STAFF')

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-14">
      <div className="relative bg-brand-surface border border-brand-border rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center gap-8 shadow-2xl">
        <Link
          href="/equipos"
          className="absolute top-6 right-6 text-brand-cream-muted hover:text-brand-cream-bright inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </Link>

        <div className="w-36 h-36 md:w-48 md:h-48 shrink-0">
          <img
            src={equipo.logo_url || '/images/default-team.svg'}
            alt={equipo.nombre}
            className="w-full h-full object-contain"
          />
        </div>

        <div className="text-center md:text-left">
          <h1 className="text-4xl md:text-6xl font-black text-brand-cream-bright uppercase italic tracking-tighter mb-3">
            {equipo.nombre}
          </h1>
          <span className="px-4 py-1 bg-brand-cream text-brand-surface-alt font-black text-lg rounded uppercase tracking-widest">
            {equipo.siglas}
          </span>
        </div>
      </div>

      {titulares.length > 0 && (
        <section>
          <div className="flex items-center gap-3 mb-6">
            <div className="h-8 w-1 bg-brand-cream" />
            <h2 className="text-2xl md:text-3xl font-black text-brand-cream-bright uppercase italic">
              Alineación Titular
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
            {titulares.map((p) => (
              <Link
                key={p.id}
                href={`/jugador/${p.id}`}
                className="group bg-brand-surface rounded-xl border border-brand-border overflow-hidden hover:border-brand-cream hover:-translate-y-1 transition-all"
              >
                <div className="bg-brand-surface-alt px-4 py-3 flex justify-between items-center border-b border-brand-border">
                  <span className="text-brand-cream-bright font-black text-xs tracking-widest">
                    {p.rol_juego || 'FILL'}
                  </span>
                  <BarChart2 className="w-4 h-4 text-brand-cream-muted group-hover:text-brand-cream-bright" />
                </div>

                <div className="p-6 flex flex-col items-center gap-3">
                  <div className="w-16 h-16 rounded-full flex items-center justify-center bg-brand-surface-alt border-2 border-brand-cream/60 text-xl font-black text-brand-cream-bright">
                    {(p.rol_juego || '?').slice(0, 1)}
                  </div>
                  <div className="text-center">
                    <h3 className="text-lg font-bold text-brand-cream-bright group-hover:text-brand-cream transition">
                      {p.nombre_invocador}
                    </h3>
                    <p className="text-[11px] text-brand-cream-muted font-mono">TITULAR</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {suplentes.length > 0 && (
          <section className="lg:col-span-2">
            <h3 className="text-lg font-bold text-brand-cream-muted uppercase tracking-widest mb-5 border-b border-brand-border pb-2 flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-brand-cream" /> Reservas
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {suplentes.map((p) => (
                <Link
                  key={p.id}
                  href={`/jugador/${p.id}`}
                  className="flex items-center gap-4 bg-brand-surface p-4 rounded-xl border border-brand-border hover:border-brand-cream transition"
                >
                  <div className="w-11 h-11 bg-brand-surface-alt rounded flex items-center justify-center font-black text-brand-cream-bright border border-brand-border">
                    {(p.rol_juego || 'F').slice(0, 1)}
                  </div>
                  <div>
                    <h4 className="text-brand-cream-bright font-bold">{p.nombre_invocador}</h4>
                    <span className="text-xs text-brand-cream-muted font-bold uppercase">
                      {p.rol_juego || 'FLEX'}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {staff.length > 0 && (
          <section className="lg:col-span-1">
            <h3 className="text-lg font-bold text-brand-cream-muted uppercase tracking-widest mb-5 border-b border-brand-border pb-2 flex items-center gap-2">
              <Brain className="w-4 h-4 text-brand-cream" /> Coaching Staff
            </h3>
            <div className="space-y-3">
              {staff.map((p) => (
                <div
                  key={p.id}
                  className="bg-brand-surface border border-brand-border p-4 rounded-xl flex items-center justify-between"
                >
                  <div>
                    <h4 className="text-brand-cream-bright font-bold">{p.nombre_invocador}</h4>
                    <span className="text-xs text-brand-cream-muted font-bold uppercase">
                      {p.tipo_rol}
                    </span>
                  </div>
                  <Brain className="w-5 h-5 text-brand-cream-muted" />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {jugadores.length === 0 && (
        <div className="text-center py-16 bg-brand-surface border border-brand-border border-dashed rounded-2xl text-brand-cream-muted">
          El roster de este equipo aún no ha sido cargado.
        </div>
      )}
    </div>
  )
}
