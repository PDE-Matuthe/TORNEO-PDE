import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Save } from 'lucide-react'
import { getJugadorById } from '@/lib/queries/jugadores'
import { getAllEquipos } from '@/lib/queries/equipos'
import { updateJugadorAction } from '@/actions/jugadores'

export const dynamic = 'force-dynamic'

export default async function EditarJugadorPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string }>
}) {
  const { id } = await params
  const { error } = await searchParams

  const [jugador, equipos] = await Promise.all([
    getJugadorById(id),
    getAllEquipos(),
  ])

  if (!jugador) notFound()

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/jugadores"
          className="p-2 rounded-lg bg-brand-surface border border-brand-border text-brand-cream-muted hover:text-brand-cream-bright"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-2xl font-black uppercase italic text-brand-cream-bright">
          Editar Jugador
        </h1>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-brand-surface-alt border border-brand-cream text-brand-cream-bright text-sm">
          {error}
        </div>
      )}

      <form
        action={updateJugadorAction.bind(null, id)}
        className="bg-brand-surface border border-brand-border rounded-xl p-6 space-y-5"
      >
        <div>
          <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-2">
            Riot ID (Nombre#TAG) *
          </label>
          <input
            type="text"
            name="nombre_invocador"
            defaultValue={jugador.nombre_invocador}
            required
            className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-3 text-brand-cream"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-2">
              Tipo de Rol
            </label>
            <select
              name="tipo_rol"
              defaultValue={jugador.tipo_rol}
              className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-3 text-brand-cream"
            >
              <option value="TITULAR">Titular</option>
              <option value="SUPLENTE">Suplente</option>
              <option value="COACH">Coach</option>
              <option value="STAFF">Staff</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-2">
              Posición en Juego
            </label>
            <select
              name="rol_juego"
              defaultValue={jugador.rol_juego || 'FILL'}
              className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-3 text-brand-cream"
            >
              <option value="TOP">TOP</option>
              <option value="JUNGLE">JUNGLE</option>
              <option value="MID">MID</option>
              <option value="ADC">ADC</option>
              <option value="SUPPORT">SUPPORT</option>
              <option value="FILL">FILL</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-2">
            Equipo
          </label>
          <select
            name="equipo_id"
            defaultValue={jugador.equipo_id || ''}
            className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-3 text-brand-cream"
          >
            <option value="">Agente Libre</option>
            {equipos.map((e) => (
              <option key={e.id} value={e.id}>
                {e.nombre} ({e.siglas})
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="w-full bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt font-black uppercase tracking-wider text-sm py-3 rounded-lg inline-flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" /> Guardar Cambios
        </button>
      </form>
    </div>
  )
}
