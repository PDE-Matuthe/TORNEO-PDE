import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, GitFork, Plus, Save, X } from 'lucide-react'
import { getTorneoById } from '@/lib/queries/torneos'
import { getAllEquipos, getEquiposByTorneo } from '@/lib/queries/equipos'
import { getPartidasByTorneo } from '@/lib/queries/partidas'
import {
  addEquipoToTorneoAction,
  generarBracketOctavosAction,
  removeEquipoFromTorneoAction,
  updateTorneoAction,
} from '@/actions/torneos'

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
      <div className="flex items-center gap-4">
        <Link
          href="/admin/torneos"
          className="p-2.5 rounded-full bg-brand-surface border border-brand-border text-brand-cream-muted hover:text-brand-cream-bright"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl md:text-3xl font-black uppercase italic text-brand-cream-bright">
            {torneo.nombre}
          </h1>
          <p className="text-xs text-brand-cream-muted uppercase tracking-wider font-bold">
            Configuración, Participantes ({inscritos.length} / 16) y Llave Octavos Bo1
          </p>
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
        <div className="space-y-6">
          <div className="bg-brand-surface border border-brand-border rounded-xl p-6 space-y-4">
            <h2 className="font-black uppercase text-sm text-brand-cream-bright border-b border-brand-border pb-2">
              Datos del Torneo
            </h2>

            <form action={updateTorneoAction.bind(null, id)} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-1">
                  Nombre
                </label>
                <input
                  type="text"
                  name="nombre"
                  defaultValue={torneo.nombre}
                  required
                  className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-2.5 text-sm text-brand-cream"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-1">
                  Descripción
                </label>
                <textarea
                  name="descripcion"
                  rows={3}
                  defaultValue={torneo.descripcion || ''}
                  className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-2.5 text-sm text-brand-cream"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-1">
                    Inicio
                  </label>
                  <input
                    type="date"
                    name="fecha_inicio"
                    defaultValue={torneo.fecha_inicio || ''}
                    className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-2 text-xs text-brand-cream"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-1">
                    Estado
                  </label>
                  <select
                    name="estado"
                    defaultValue={torneo.estado}
                    className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-2 text-xs text-brand-cream"
                  >
                    <option value="PROXIMO">Próximo</option>
                    <option value="EN_CURSO">En Curso</option>
                    <option value="FINALIZADO">Finalizado</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-1">
                  Precio de Inscripción (ARS)
                </label>
                <input
                  type="number"
                  name="precio_inscripcion"
                  min="0"
                  step="100"
                  defaultValue={torneo.precio_inscripcion ?? 0}
                  className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-2 text-xs text-brand-cream"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-brand-cream cursor-pointer select-none">
                <input
                  type="checkbox"
                  name="inscripciones_abiertas"
                  defaultChecked={torneo.inscripciones_abiertas !== false}
                  className="accent-[#e1d9d4]"
                />
                <span>Inscripciones abiertas en /inscripcion</span>
              </label>

              <button
                type="submit"
                className="w-full bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt font-black text-xs uppercase tracking-wider py-2.5 rounded-lg inline-flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" /> Guardar Cambios
              </button>
            </form>
          </div>

          <div className="bg-brand-surface border border-brand-cream/40 rounded-xl p-6 space-y-4">
            <h2 className="font-black uppercase text-sm text-brand-cream-bright flex items-center gap-2">
              <GitFork className="w-4 h-4 text-brand-cream" /> Generador de Llave
            </h2>
            <p className="text-xs text-brand-cream-muted">
              Crea automáticamente las 15 partidas Bo1 (8 Octavos, 4 Cuartos, 2 Semis y Final).
              Partidas actuales: <strong className="text-brand-cream-bright">{partidas.length}</strong>.
            </p>
            <form
              action={generarBracketOctavosAction.bind(null, id)}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-1">
                  Fecha base de Octavos
                </label>
                <input
                  type="datetime-local"
                  name="fecha_inicio_bracket"
                  className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-2 text-xs text-brand-cream"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-brand-cream cursor-pointer">
                <input type="checkbox" name="sortear_equipos" defaultChecked />
                Sortear equipos inscritos en los 8 cruces de Octavos
              </label>
              <button
                type="submit"
                disabled={partidas.length > 0}
                className="w-full bg-brand-cream hover:bg-brand-cream-bright disabled:opacity-40 text-brand-surface-alt font-black text-xs uppercase tracking-wider py-2.5 rounded-lg transition"
              >
                Generar Bracket Octavos (15 Partidas)
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-brand-surface border border-brand-border rounded-xl overflow-hidden flex flex-col h-[540px]">
            <div className="bg-brand-surface-alt px-4 py-3 border-b border-brand-border flex justify-between items-center">
              <span className="text-sm font-bold text-brand-cream-bright">Disponibles</span>
              <span className="text-xs bg-brand-surface px-2 py-0.5 rounded text-brand-cream-muted">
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
                    className="w-full bg-brand-surface-alt hover:bg-brand-bg border border-brand-border hover:border-brand-cream p-3 rounded-lg flex items-center justify-between transition text-left"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={eq.logo_url || '/images/default-team.svg'}
                        alt={eq.nombre}
                        className="w-7 h-7 object-contain"
                      />
                      <span className="text-sm font-medium text-brand-cream-bright">
                        {eq.nombre}
                      </span>
                    </div>
                    <Plus className="w-4 h-4 text-brand-cream-muted" />
                  </button>
                </form>
              ))}
              {disponibles.length === 0 && (
                <p className="text-center text-xs text-brand-cream-muted py-10">
                  No hay más equipos disponibles.
                </p>
              )}
            </div>
          </div>

          <div className="bg-brand-surface border border-brand-border rounded-xl overflow-hidden flex flex-col h-[540px]">
            <div className="bg-brand-surface-alt px-4 py-3 border-b border-brand-border flex justify-between items-center">
              <span className="text-sm font-bold text-emerald-300">
                Inscritos en el Torneo
              </span>
              <span className="text-xs bg-emerald-950/60 text-emerald-200 px-2 py-0.5 rounded">
                {inscritos.length} / 16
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
                    className="w-full bg-brand-surface-alt hover:bg-brand-bg border border-brand-border hover:border-brand-cream p-3 rounded-lg flex items-center justify-between transition text-left"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={eq.logo_url || '/images/default-team.svg'}
                        alt={eq.nombre}
                        className="w-7 h-7 object-contain"
                      />
                      <span className="text-sm font-bold text-brand-cream-bright">
                        {eq.nombre}
                      </span>
                    </div>
                    <X className="w-4 h-4 text-brand-cream-muted" />
                  </button>
                </form>
              ))}
              {inscritos.length === 0 && (
                <p className="text-center text-xs text-brand-cream-muted py-10">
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
