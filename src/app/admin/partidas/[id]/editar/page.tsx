import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Save } from 'lucide-react'
import { getPartidaById } from '@/lib/queries/partidas'
import { getAllEquipos, getEquiposByTorneo } from '@/lib/queries/equipos'
import { formatDatetimeLocalInputAR } from '@/lib/format'
import { updatePartidaAction } from '@/actions/partidas'

export const dynamic = 'force-dynamic'

export default async function EditarPartidaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string }>
}) {
  const { id } = await params
  const { error } = await searchParams

  const partida = await getPartidaById(id)
  if (!partida) notFound()

  const equiposTorneo = await getEquiposByTorneo(partida.torneo_id)
  const equipos = equiposTorneo.length > 0 ? equiposTorneo : await getAllEquipos()

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/partidas"
          className="p-2 rounded-lg bg-brand-surface border border-brand-border text-brand-cream-muted hover:text-brand-cream-bright"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-black uppercase italic text-brand-cream-bright">
            Editar Configuración de Partida
          </h1>
          <p className="text-xs text-brand-cream-muted">{partida.torneo?.nombre}</p>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-brand-surface-alt border border-brand-cream text-brand-cream-bright text-sm">
          {error}
        </div>
      )}

      <form
        action={updatePartidaAction.bind(null, id)}
        className="bg-brand-surface border border-brand-border rounded-xl p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-sky-300 mb-2">
              Equipo Azul
            </label>
            <select
              name="equipo_azul_id"
              defaultValue={partida.equipo_azul_id || ''}
              className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-3 text-brand-cream text-sm"
            >
              <option value="">Por definir (TBD)</option>
              {equipos.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre} ({e.siglas})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-brand-cream-bright mb-2">
              Equipo Rojo
            </label>
            <select
              name="equipo_rojo_id"
              defaultValue={partida.equipo_rojo_id || ''}
              className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-3 text-brand-cream text-sm"
            >
              <option value="">Por definir (TBD)</option>
              {equipos.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre} ({e.siglas})
                </option>
              ))}
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs font-bold text-brand-cream cursor-pointer">
          <input type="checkbox" name="swap_sides" />
          Intercambiar lados (Azul ↔ Rojo)
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-2">
              Fecha y Hora (AR)
            </label>
            <input
              type="datetime-local"
              name="fecha_partida"
              defaultValue={formatDatetimeLocalInputAR(partida.fecha_partida)}
              className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-2.5 text-brand-cream text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-2">
              Estado
            </label>
            <select
              name="estado"
              defaultValue={partida.estado}
              className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-2.5 text-brand-cream text-sm"
            >
              <option value="PROGRAMADO">PROGRAMADO</option>
              <option value="EN_VIVO">EN_VIVO (Transmisión)</option>
              <option value="FINALIZADO">FINALIZADO</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-2">
              Fase
            </label>
            <select
              name="fase_torneo"
              defaultValue={partida.fase_torneo}
              className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-2.5 text-brand-cream text-sm"
            >
              <option value="Octavos">Octavos</option>
              <option value="Cuartos">Cuartos</option>
              <option value="Semifinal">Semifinal</option>
              <option value="Final">Final</option>
              <option value="Dieciseisavos">Dieciseisavos</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-2">
              Posición en Bracket
            </label>
            <input
              type="number"
              name="posicion_bracket"
              min={1}
              max={16}
              defaultValue={partida.posicion_bracket ?? ''}
              className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-2.5 text-brand-cream text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-2">
            URL del VOD (YouTube / Twitch)
          </label>
          <input
            type="url"
            name="vod_url"
            defaultValue={partida.vod_url || ''}
            placeholder="https://youtube.com/..."
            className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-3 text-brand-cream text-sm"
          />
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
