import Link from 'next/link'
import { Edit, Plus, Trash2 } from 'lucide-react'
import { getAllEquipos } from '@/lib/queries/equipos'
import { deleteEquipoAction } from '@/actions/equipos'

export const dynamic = 'force-dynamic'

export default async function AdminEquiposPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>
}) {
  const { success, error } = await searchParams
  const equipos = await getAllEquipos()

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black uppercase italic text-brand-cream-bright">Equipos</h1>
          <p className="text-sm text-brand-cream-muted">
            Gestiona escuadras, logos y rosters.
          </p>
        </div>
        <Link
          href="/admin/equipos/crear"
          className="bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt text-xs font-black uppercase tracking-wider px-4 py-2.5 rounded-lg inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Nuevo Equipo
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {equipos.map((eq) => (
          <div
            key={eq.id}
            className="bg-brand-surface border border-brand-border rounded-xl p-5 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={eq.logo_url || '/images/default-team.svg'}
                alt={eq.nombre}
                className="w-12 h-12 object-contain shrink-0"
              />
              <div className="min-w-0">
                <div className="font-black text-brand-cream-bright truncate">{eq.nombre}</div>
                <div className="text-xs font-bold text-brand-cream-muted uppercase">
                  {eq.siglas}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                href={`/admin/equipos/${eq.id}`}
                className="p-2 rounded-lg bg-brand-surface-alt hover:bg-brand-border text-brand-cream"
                title="Editar equipo y roster"
              >
                <Edit className="w-4 h-4" />
              </Link>
              <form action={deleteEquipoAction.bind(null, eq.id)}>
                <button
                  type="submit"
                  className="p-2 rounded-lg bg-brand-surface-alt hover:bg-brand-cream text-brand-cream-muted hover:text-brand-surface-alt"
                  title="Eliminar equipo"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        ))}
      </div>

      {equipos.length === 0 && (
        <div className="text-center py-14 bg-brand-surface border border-brand-border border-dashed rounded-xl text-brand-cream-muted">
          No hay equipos creados todavía.
        </div>
      )}
    </div>
  )
}
