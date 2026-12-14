import Link from 'next/link'
import { Calendar, Crown, GitFork, Users } from 'lucide-react'
import { getAllTorneos, getTorneoActivo } from '@/lib/queries/torneos'

export const dynamic = 'force-dynamic'

export default async function TorneosAnterioresPage() {
  const [allTorneos, torneoActivo] = await Promise.all([
    getAllTorneos(),
    getTorneoActivo(),
  ])

  const historicos = allTorneos.filter(
    (t) => !torneoActivo || t.id !== torneoActivo.id
  )

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-10">
      <div className="text-center">
        <h1 className="text-4xl md:text-6xl font-black text-brand-cream-bright italic uppercase tracking-tighter">
          Torneos Anteriores
        </h1>
        <p className="text-brand-cream-muted text-sm uppercase tracking-widest font-bold mt-2">
          Archivo histórico de ediciones
        </p>
      </div>

      {historicos.length === 0 ? (
        <div className="text-center py-16 bg-brand-surface border border-brand-border border-dashed rounded-xl text-brand-cream-muted">
          No hay torneos anteriores registrados todavía.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {historicos.map((t) => (
            <div
              key={t.id}
              className="bg-brand-surface border border-brand-border rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-brand-cream transition"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded bg-brand-surface-alt border border-brand-border text-brand-cream-muted">
                    {t.estado}
                  </span>
                  <span className="text-xs text-brand-cream-muted">
                    {t.equipo_count} equipos
                  </span>
                </div>
                <h2 className="text-2xl font-black text-brand-cream-bright italic uppercase">
                  {t.nombre}
                </h2>
                {t.descripcion && (
                  <p className="text-sm text-brand-cream-muted mt-2">{t.descripcion}</p>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-brand-border">
                <Link
                  href={`/torneo/${t.id}/calendario`}
                  className="flex items-center justify-center gap-1.5 py-2 rounded-lg bg-brand-surface-alt hover:bg-brand-cream text-xs font-bold text-brand-cream hover:text-brand-surface-alt transition"
                >
                  <Calendar className="w-3.5 h-3.5" /> Calendario
                </Link>
                <Link
                  href={`/torneo/${t.id}/bracket`}
                  className="flex items-center justify-center gap-1.5 py-2 rounded-lg bg-brand-surface-alt hover:bg-brand-cream text-xs font-bold text-brand-cream hover:text-brand-surface-alt transition"
                >
                  <GitFork className="w-3.5 h-3.5" /> Bracket
                </Link>
                <Link
                  href={`/torneo/${t.id}/equipos`}
                  className="flex items-center justify-center gap-1.5 py-2 rounded-lg bg-brand-surface-alt hover:bg-brand-cream text-xs font-bold text-brand-cream hover:text-brand-surface-alt transition"
                >
                  <Users className="w-3.5 h-3.5" /> Equipos
                </Link>
                <Link
                  href={`/torneo/${t.id}/mvp`}
                  className="flex items-center justify-center gap-1.5 py-2 rounded-lg bg-brand-surface-alt hover:bg-brand-cream text-xs font-bold text-brand-cream hover:text-brand-surface-alt transition"
                >
                  <Crown className="w-3.5 h-3.5" /> MVP
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
