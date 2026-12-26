import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, GitFork, Plus, Save, X } from 'lucide-react'
import { getTorneoById } from '@/lib/queries/torneos'
import { getAllEquipos, getEquiposByTorneo } from '@/lib/queries/equipos'
import { getPartidasByTorneo } from '@/lib/queries/partidas'
import { MAX_EQUIPOS_TORNEO } from '@/lib/inscripciones-constants'
import {
  addEquipoToTorneoAction,
  generarBracketOctavosAction,
  removeEquipoFromTorneoAction,
  updateTorneoAction,
} from '@/actions/torneos'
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

export default async function EditarTorneoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ success?: string; error?: string }>
}) {
  const { id } = await params
  const { success, error } = await searchParams

  const [torneo, allEquipos, inscritos, partidas] = await Promise.all([
    getTorneoById(id),
    getAllEquipos(),
    getEquiposByTorneo(id),
    getPartidasByTorneo(id),
  ])

  if (!torneo) notFound()

  const inscritosIds = new Set(inscritos.map((e) => e.id))
  const disponibles = allEquipos.filter((e) => !inscritosIds.has(e.id))

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center gap-3.5">
        <Link href="/admin?tab=torneos" className={ADMIN_BACK_BTN}>
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-brand-cream-muted">
            Configuración, Participantes ({inscritos.length} / {MAX_EQUIPOS_TORNEO}) y Llave
          </p>
          <h1 className="font-display text-3xl uppercase text-brand-cream-bright leading-none">
            {torneo.nombre}
          </h1>
        </div>
      </div>

      {success && <div className={ADMIN_ALERT_SUCCESS}>{success}</div>}
      {error && <div className={ADMIN_ALERT_ERROR}>{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-6">
          <div className={`${ADMIN_CARD_HUD} p-6 space-y-4`}>
            <h2 className="font-mono font-bold uppercase text-xs tracking-[0.2em] text-brand-cream-bright border-b border-white/10 pb-2.5">
              Datos del Torneo
            </h2>

            <form action={updateTorneoAction.bind(null, id)} className="space-y-4">
              <div>
                <label className={ADMIN_LABEL_HUD}>Nombre</label>
                <input
                  type="text"
                  name="nombre"
                  defaultValue={torneo.nombre}
                  required
                  className={ADMIN_INPUT_HUD}
                />
              </div>

              <div>
                <label className={ADMIN_LABEL_HUD}>Descripción</label>
                <textarea
                  name="descripcion"
                  rows={3}
                  defaultValue={torneo.descripcion || ''}
                  className={ADMIN_INPUT_HUD}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={ADMIN_LABEL_HUD}>Inicio</label>
                  <input
                    type="date"
                    name="fecha_inicio"
                    defaultValue={torneo.fecha_inicio || ''}
                    className={`${ADMIN_INPUT_HUD} text-xs`}
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL_HUD}>Estado</label>
                  <select
                    name="estado"
                    defaultValue={torneo.estado}
                    className={ADMIN_SELECT_HUD}
                  >
                    <option value="PROXIMO">Próximo</option>
                    <option value="EN_CURSO">En Curso</option>
                    <option value="FINALIZADO">Finalizado</option>
                  </select>
                </div>
              </div>

              <div>
                <label className={ADMIN_LABEL_HUD}>Precio de Inscripción (ARS)</label>
                <input
                  type="number"
                  name="precio_inscripcion"
                  min="0"
                  step="100"
                  defaultValue={torneo.precio_inscripcion ?? 0}
                  className={ADMIN_INPUT_HUD}
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-mono text-brand-cream cursor-pointer select-none">
                <input
                  type="checkbox"
                  name="inscripciones_abiertas"
                  defaultChecked={torneo.inscripciones_abiertas !== false}
                  className="accent-[#e1d9d4]"
                />
                <span>Inscripciones abiertas en /inscripcion</span>
              </label>

              <button type="submit" className={`${ADMIN_BTN_PRIMARY} w-full py-2.5`}>
                <Save className="w-4 h-4" /> Guardar Cambios
              </button>
            </form>
          </div>

          <div className={`${ADMIN_CARD_HUD} border-brand-cream/35 p-6 space-y-4`}>
            <h2 className="font-mono font-bold uppercase text-xs tracking-[0.2em] text-brand-cream-bright flex items-center gap-2">
              <GitFork className="w-4 h-4 text-brand-cream" /> Generador de Llave
            </h2>
            <p className="text-xs text-brand-cream-muted leading-relaxed">
              Crea automáticamente las 15 partidas Bo1 (8 Octavos, 4 Cuartos, 2 Semis y
              Final). Partidas actuales:{' '}
              <strong className="text-brand-cream-bright">{partidas.length}</strong>.
            </p>
            <form action={generarBracketOctavosAction.bind(null, id)} className="space-y-3">
              <div>
                <label className={ADMIN_LABEL_HUD}>Fecha base de Octavos</label>
                <input
                  type="datetime-local"
                  name="fecha_inicio_bracket"
                  className={`${ADMIN_INPUT_HUD} text-xs`}
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-brand-cream cursor-pointer">
                <input
                  type="checkbox"
                  name="sortear_equipos"
                  defaultChecked
                  className="accent-[#e1d9d4]"
                />
                Sortear equipos inscritos en los 8 cruces de Octavos
              </label>
              <button
                type="submit"
                disabled={partidas.length > 0}
                className={`${ADMIN_BTN_PRIMARY} w-full py-2.5`}
              >
                Generar Bracket Octavos (15 Partidas)
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className={`${ADMIN_CARD_HUD} overflow-hidden flex flex-col h-[540px]`}>
            <div className="bg-black/60 px-4 py-3 border-b border-white/10 flex justify-between items-center">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-brand-cream-bright">
                Disponibles
              </span>
              <span className="text-[10px] font-mono bg-white/10 px-2 py-0.5 rounded text-brand-cream">
                {disponibles.length}
              </span>
            </div>
            <div className="p-4 overflow-y-auto space-y-2 flex-1">
              {disponibles.map((eq) => (
                <form
                  key={eq.id}
                  action={addEquipoToTorneoAction.bind(null, id, eq.id)}
                >
                  <button
                    type="submit"
                    className="w-full bg-black/45 hover:bg-white/[0.06] border border-white/10 hover:border-brand-cream/45 p-3 rounded-lg flex items-center justify-between transition text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={eq.logo_url || '/images/default-team.svg'}
                        alt={eq.nombre}
                        className="w-7 h-7 object-contain shrink-0"
                      />
                      <span className="text-sm font-medium text-brand-cream-bright truncate">
                        {eq.nombre}
                      </span>
                    </div>
                    <Plus className="w-4 h-4 text-brand-cream-muted shrink-0" />
                  </button>
                </form>
              ))}
              {disponibles.length === 0 && (
                <p className="text-center text-xs font-mono text-brand-cream-muted py-10">
                  No hay más equipos disponibles.
                </p>
              )}
            </div>
          </div>

          <div className={`${ADMIN_CARD_HUD} overflow-hidden flex flex-col h-[540px]`}>
            <div className="bg-black/60 px-4 py-3 border-b border-white/10 flex justify-between items-center">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-300">
                Inscritos en el Torneo
              </span>
              <span className="text-[10px] font-mono bg-emerald-950/75 border border-emerald-500/40 text-emerald-200 px-2 py-0.5 rounded">
                {inscritos.length} / {MAX_EQUIPOS_TORNEO}
              </span>
            </div>
            <div className="p-4 overflow-y-auto space-y-2 flex-1">
              {inscritos.map((eq) => (
                <form
                  key={eq.id}
                  action={removeEquipoFromTorneoAction.bind(null, id, eq.id)}
                >
                  <button
                    type="submit"
                    className="w-full bg-black/45 hover:bg-rose-950/45 border border-white/10 hover:border-rose-500/45 p-3 rounded-lg flex items-center justify-between transition text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={eq.logo_url || '/images/default-team.svg'}
                        alt={eq.nombre}
                        className="w-7 h-7 object-contain shrink-0"
                      />
                      <span className="text-sm font-bold text-brand-cream-bright truncate">
                        {eq.nombre}
                      </span>
                    </div>
                    <X className="w-4 h-4 text-brand-cream-muted shrink-0" />
                  </button>
                </form>
              ))}
              {inscritos.length === 0 && (
                <p className="text-center text-xs font-mono text-brand-cream-muted py-10">
                  Agrega equipos desde la columna izquierda.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
