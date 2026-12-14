import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Plus, Save, UserMinus } from 'lucide-react'
import { getEquipoById } from '@/lib/queries/equipos'
import { getFreeAgents, getJugadoresByEquipo } from '@/lib/queries/jugadores'
import {
  assignPlayerToTeamAction,
  releasePlayerFromTeamAction,
  updateEquipoAction,
} from '@/actions/equipos'

export const dynamic = 'force-dynamic'

export default async function EditarEquipoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ success?: string; error?: string }>
}) {
  const { id } = await params
  const { success, error } = await searchParams

  const [equipo, roster, freeAgents] = await Promise.all([
    getEquipoById(id),
    getJugadoresByEquipo(id),
    getFreeAgents(),
  ])

  if (!equipo) notFound()

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/equipos"
          className="p-2.5 rounded-full bg-brand-surface border border-brand-border text-brand-cream-muted hover:text-brand-cream-bright"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="flex items-center gap-3">
          <img
            src={equipo.logo_url || '/images/default-team.svg'}
            alt={equipo.nombre}
            className="w-10 h-10 object-contain"
          />
          <div>
            <h1 className="text-2xl font-black uppercase italic text-brand-cream-bright">
              {equipo.nombre}
            </h1>
            <p className="text-xs text-brand-cream-muted uppercase font-bold">
              Configuración y Gestión de Roster
            </p>
          </div>
        </div>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          action={updateEquipoAction.bind(null, id)}
          className="bg-brand-surface border border-brand-border rounded-xl p-6 space-y-4 h-fit"
        >
          <h2 className="font-black uppercase text-sm text-brand-cream-bright border-b border-brand-border pb-2">
            Datos del Equipo
          </h2>

          <div>
            <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-1">
              Nombre
            </label>
            <input
              type="text"
              name="nombre"
              defaultValue={equipo.nombre}
              required
              className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-2.5 text-sm text-brand-cream"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-1">
              Siglas
            </label>
            <input
              type="text"
              name="siglas"
              defaultValue={equipo.siglas}
              required
              className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-2.5 text-sm text-brand-cream uppercase"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-1">
              Reemplazar Logo (Archivo)
            </label>
            <input
              type="file"
              name="logo_file"
              accept="image/*"
              className="w-full text-xs text-brand-cream-muted file:mr-2 file:py-1.5 file:px-3 file:rounded file:border-0 file:bg-brand-surface-alt file:text-brand-cream"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-1">
              URL Logo
            </label>
            <input
              type="url"
              name="logo_url"
              defaultValue={equipo.logo_url || ''}
              className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-2.5 text-xs text-brand-cream"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt font-black text-xs uppercase tracking-wider py-2.5 rounded-lg inline-flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" /> Guardar Cambios
          </button>
        </form>

        <div className="lg:col-span-2 bg-brand-surface border border-brand-border rounded-xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border pb-4">
            <h2 className="font-black uppercase text-sm text-brand-cream-bright">
              Roster Actual ({roster.length})
            </h2>

            <form
              action={assignPlayerToTeamAction.bind(null, id)}
              className="flex gap-2"
            >
              <select
                name="jugadorId"
                defaultValue=""
                className="bg-brand-surface-alt border border-brand-border rounded-lg px-3 py-2 text-xs text-brand-cream"
              >
                <option value="" disabled>
                  Fichar Agente Libre...
                </option>
                {freeAgents.map((fa) => (
                  <option key={fa.id} value={fa.id}>
                    {fa.nombre_invocador} ({fa.rol_juego || fa.tipo_rol})
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt text-xs font-black px-3 py-2 rounded-lg inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Fichar
              </button>
            </form>
          </div>

          <div className="space-y-2.5">
            {roster.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between bg-brand-surface-alt border border-brand-border p-3.5 rounded-lg"
              >
                <div>
                  <div className="font-bold text-brand-cream-bright">{p.nombre_invocador}</div>
                  <div className="text-xs text-brand-cream-muted uppercase font-bold">
                    {p.tipo_rol} {p.rol_juego ? `· ${p.rol_juego}` : ''}
                  </div>
                </div>

                <form action={releasePlayerFromTeamAction.bind(null, id, p.id)}>
                  <button
                    type="submit"
                    className="text-xs font-bold text-brand-cream hover:text-brand-surface-alt hover:bg-brand-cream px-3 py-1.5 rounded-lg border border-brand-border inline-flex items-center gap-1.5 transition"
                  >
                    <UserMinus className="w-3.5 h-3.5" /> Liberar
                  </button>
                </form>
              </div>
            ))}

            {roster.length === 0 && (
              <p className="text-center text-sm text-brand-cream-muted py-10">
                No hay jugadores en este equipo todavía.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
