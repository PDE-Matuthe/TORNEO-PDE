import Link from 'next/link'
import { CheckCircle2, Edit, Plus, Trash2 } from 'lucide-react'
import { getAllTorneos } from '@/lib/queries/torneos'
import { activateTorneoAction, deleteTorneoAction } from '@/actions/torneos'

export const dynamic = 'force-dynamic'

export default async function AdminTorneosPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>
}) {
  const { success, error } = await searchParams
  const torneos = await getAllTorneos()

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black uppercase italic text-brand-cream-bright">Torneos</h1>
          <p className="text-sm text-brand-cream-muted">
            Administra ediciones, equipos participantes y torneo activo.
          </p>
        </div>
        <Link
          href="/admin/torneos/crear"
          className="bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt text-xs font-black uppercase tracking-wider px-4 py-2.5 rounded-lg inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Crear Torneo
        </Link>
      </div>

      {success && (
        <div className="p-3 rounded-lg bg-emerald-950/70 border border-emerald-700 text-emerald-200 text-sm">
          {success}
        </div>
      )}
      {error && (
        <div className="p-3 rounded-lg bg-brand-surface-alt border border-brand-cream text-brand-cream-bright text-sm">
          {error}
        </div>
      )}

      <div className="grid gap-4">
        {torneos.map((t) => (
          <div
            key={t.id}
            className={`bg-brand-surface border rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
              t.activo ? 'border-brand-cream' : 'border-brand-border'
            }`}
          >
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl font-black text-brand-cream-bright uppercase italic">
                  {t.nombre}
                </h2>
                {t.activo && (
                  <span className="px-2.5 py-0.5 rounded-full bg-brand-cream text-brand-surface-alt text-[10px] font-black uppercase tracking-widest">
                    Activo
                  </span>
                )}
                <span className="px-2 py-0.5 rounded bg-brand-surface-alt border border-brand-border text-[10px] font-bold uppercase text-brand-cream-muted">
                  {t.estado}
                </span>
              </div>
              <p className="text-xs text-brand-cream-muted mt-1">
                {t.equipo_count} / 16 equipos inscritos
                {t.fecha_inicio ? ` · Inicio: ${t.fecha_inicio}` : ''}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!t.activo && (
                <form action={activateTorneoAction.bind(null, t.id)}>
                  <button
                    type="submit"
                    className="bg-brand-surface-alt hover:bg-emerald-800 text-brand-cream text-xs font-bold px-3 py-2 rounded-lg border border-brand-border inline-flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Activar
                  </button>
                </form>
              )}

              <Link
                href={`/admin/torneos/${t.id}`}
                className="bg-brand-surface-alt hover:bg-brand-border text-brand-cream text-xs font-bold px-3 py-2 rounded-lg border border-brand-border inline-flex items-center gap-1.5"
              >
                <Edit className="w-3.5 h-3.5" /> Editar / Bracket
              </Link>

              <form action={deleteTorneoAction.bind(null, t.id)}>
                <button
                  type="submit"
                  className="bg-brand-surface-alt hover:bg-brand-cream text-brand-cream-muted hover:text-brand-surface-alt text-xs font-bold px-3 py-2 rounded-lg border border-brand-border inline-flex items-center gap-1.5 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Eliminar
                </button>
              </form>
            </div>
          </div>
        ))}

        {torneos.length === 0 && (
          <div className="text-center py-14 bg-brand-surface border border-brand-border border-dashed rounded-xl text-brand-cream-muted">
            No hay torneos creados todavía.
          </div>
        )}
      </div>
    </div>
  )
}
