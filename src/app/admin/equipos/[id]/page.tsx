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
import {
  ADMIN_ALERT_ERROR,
  ADMIN_ALERT_SUCCESS,
  ADMIN_BACK_BTN,
  ADMIN_BTN_PRIMARY,
  ADMIN_CARD_HUD,
  ADMIN_INPUT_HUD,
  ADMIN_LABEL_HUD,
  ADMIN_SELECT_HUD,
} from '@/components/admin/admin-styles'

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
      <div className="flex items-center gap-3.5">
        <Link href="/admin?tab=equipos" className={ADMIN_BACK_BTN}>
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-lg bg-black/60 border border-white/15 p-1.5 flex items-center justify-center shrink-0">
            <img
              src={equipo.logo_url || '/images/default-team.svg'}
              alt={equipo.nombre}
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-brand-cream-muted">
              Configuración y Gestión de Roster
            </p>
            <h1 className="font-display text-3xl uppercase text-brand-cream-bright leading-none">
              {equipo.nombre}
            </h1>
          </div>
        </div>
      </div>

      {success && <div className={ADMIN_ALERT_SUCCESS}>{success}</div>}
      {error && <div className={ADMIN_ALERT_ERROR}>{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          action={updateEquipoAction.bind(null, id)}
          className={`${ADMIN_CARD_HUD} p-6 space-y-4 h-fit`}
        >
          <h2 className="font-mono font-bold uppercase text-xs tracking-[0.2em] text-brand-cream-bright border-b border-white/10 pb-2.5">
            Datos del Equipo
          </h2>

          <div>
            <label className={ADMIN_LABEL_HUD}>Nombre</label>
            <input
              type="text"
              name="nombre"
              defaultValue={equipo.nombre}
              required
              className={ADMIN_INPUT_HUD}
            />
          </div>

          <div>
            <label className={ADMIN_LABEL_HUD}>Siglas</label>
            <input
              type="text"
              name="siglas"
              defaultValue={equipo.siglas}
              required
              className={`${ADMIN_INPUT_HUD} font-mono uppercase tracking-widest`}
            />
          </div>

          <div>
            <label className={ADMIN_LABEL_HUD}>Reemplazar Logo (Archivo)</label>
            <input
              type="file"
              name="logo_file"
              accept="image/*"
              className="w-full text-xs font-mono text-brand-cream-muted file:mr-2 file:py-1.5 file:px-3 file:rounded file:border file:border-white/15 file:bg-black/60 file:text-brand-cream"
            />
          </div>

          <div>
            <label className={ADMIN_LABEL_HUD}>URL Logo</label>
            <input
              type="url"
              name="logo_url"
              defaultValue={equipo.logo_url || ''}
              className={`${ADMIN_INPUT_HUD} text-xs`}
            />
          </div>

          <button type="submit" className={`${ADMIN_BTN_PRIMARY} w-full py-2.5`}>
            <Save className="w-4 h-4" /> Guardar Cambios
          </button>
        </form>

        <div className={`${ADMIN_CARD_HUD} lg:col-span-2 p-6 space-y-5`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
            <h2 className="font-mono font-bold uppercase text-xs tracking-[0.2em] text-brand-cream-bright">
              Roster Actual ({roster.length})
            </h2>

            <form action={assignPlayerToTeamAction.bind(null, id)} className="flex gap-2">
              <select
                name="jugadorId"
                defaultValue=""
                className={`${ADMIN_SELECT_HUD} w-auto py-2`}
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
              <button type="submit" className={`${ADMIN_BTN_PRIMARY} py-2 px-3`}>
                <Plus className="w-3.5 h-3.5" /> Fichar
              </button>
            </form>
          </div>

          <div className="space-y-2.5">
            {roster.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between bg-black/45 border border-white/10 p-3.5 rounded-lg"
              >
                <div>
                  <div className="font-bold text-brand-cream-bright">{p.nombre_invocador}</div>
                  <div className="text-[11px] font-mono text-brand-cream-muted uppercase">
                    {p.tipo_rol} {p.rol_juego ? `· ${p.rol_juego}` : ''}
                    {p.rango_actual ? ` · ${p.rango_actual}` : ''}
                  </div>
                </div>

                <form action={releasePlayerFromTeamAction.bind(null, id, p.id)}>
                  <button
                    type="submit"
                    className="text-[11px] font-mono font-bold uppercase text-rose-200 hover:bg-rose-900/65 bg-black/50 px-3 py-1.5 rounded border border-white/15 hover:border-rose-500/45 inline-flex items-center gap-1.5 transition"
                  >
                    <UserMinus className="w-3.5 h-3.5" /> Liberar
                  </button>
                </form>
              </div>
            ))}

            {roster.length === 0 && (
              <p className="text-center text-sm font-mono text-brand-cream-muted py-10">
                No hay jugadores en este equipo todavía.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
