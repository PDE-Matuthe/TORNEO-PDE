import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getTorneoById } from '@/lib/queries/torneos'
import { getEquiposByTorneo } from '@/lib/queries/equipos'

export const dynamic = 'force-dynamic'

export default async function TorneoEquiposPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const torneo = await getTorneoById(id)
  if (!torneo) notFound()

  const equipos = await getEquiposByTorneo(id)

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-6xl font-black text-brand-cream-bright italic uppercase tracking-tighter mb-2">
          Equipos Participantes
        </h1>
        <p className="text-brand-cream-muted text-sm font-bold uppercase tracking-widest">
          {torneo.nombre}
        </p>
      </div>

      {equipos.length === 0 ? (
        <div className="text-center py-20 bg-brand-surface border border-brand-border border-dashed rounded-2xl text-brand-cream-muted">
          No hubo equipos inscritos en este torneo.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {equipos.map((eq) => (
            <Link
              key={eq.id}
              href={`/equipos/${eq.id}`}
              className="group bg-brand-surface border border-brand-border rounded-2xl p-6 flex flex-col items-center text-center hover:border-brand-cream transition-all"
            >
              <img
                src={eq.logo_url || '/images/default-team.svg'}
                alt={eq.nombre}
                className="w-24 h-24 object-contain mb-4"
              />
              <h2 className="text-xl font-black text-brand-cream-bright italic uppercase">
                {eq.nombre}
              </h2>
              <span className="mt-2 px-3 py-0.5 rounded bg-brand-cream text-brand-surface-alt text-xs font-black uppercase tracking-widest">
                {eq.siglas}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
