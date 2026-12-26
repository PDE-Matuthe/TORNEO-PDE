import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Save } from 'lucide-react'
import { getPartidaById } from '@/lib/queries/partidas'
import { getAllEquipos, getEquiposByTorneo } from '@/lib/queries/equipos'
import { formatDatetimeLocalInputAR } from '@/lib/format'
import { updatePartidaAction } from '@/actions/partidas'
import {
  ADMIN_ALERT_ERROR,
  ADMIN_BACK_BTN,
  ADMIN_BTN_PRIMARY,
  ADMIN_CARD_HUD,
  ADMIN_INPUT_HUD,
  ADMIN_LABEL_HUD,
  ADMIN_SELECT_HUD,
} from '@/components/admin/admin-styles'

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
      <div className="flex items-center gap-3.5">
        <Link href="/admin?tab=partidas" className={ADMIN_BACK_BTN}>
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-brand-cream-muted">
            {partida.torneo?.nombre}
          </p>
          <h1 className="font-display text-3xl uppercase text-brand-cream-bright leading-none">
            Editar Partida
          </h1>
        </div>
      </div>

      {error && <div className={ADMIN_ALERT_ERROR}>{error}</div>}

      <form
        action={updatePartidaAction.bind(null, id)}
        className={`${ADMIN_CARD_HUD} p-6 space-y-5`}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-sky-300 mb-1.5">
              Equipo Azul
            </label>
            <select
              name="equipo_azul_id"
              defaultValue={partida.equipo_azul_id || ''}
              className={ADMIN_SELECT_HUD}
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
            <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-rose-300 mb-1.5">
              Equipo Rojo
            </label>
            <select
              name="equipo_rojo_id"
              defaultValue={partida.equipo_rojo_id || ''}
              className={ADMIN_SELECT_HUD}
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

        <label className="flex items-center gap-2 text-xs font-mono text-brand-cream cursor-pointer">
          <input type="checkbox" name="swap_sides" className="accent-[#e1d9d4]" />
          Intercambiar lados (Azul ↔ Rojo)
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={ADMIN_LABEL_HUD}>Fecha y Hora (AR)</label>
            <input
              type="datetime-local"
              name="fecha_partida"
              defaultValue={formatDatetimeLocalInputAR(partida.fecha_partida)}
              className={`${ADMIN_INPUT_HUD} text-xs`}
            />
          </div>

          <div>
            <label className={ADMIN_LABEL_HUD}>Estado</label>
            <select
              name="estado"
              defaultValue={partida.estado}
              className={ADMIN_SELECT_HUD}
            >
              <option value="PROGRAMADO">PROGRAMADO</option>
              <option value="EN_VIVO">EN_VIVO (Transmisión)</option>
              <option value="FINALIZADO">FINALIZADO</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={ADMIN_LABEL_HUD}>Fase</label>
            <select
              name="fase_torneo"
              defaultValue={partida.fase_torneo}
              className={ADMIN_SELECT_HUD}
            >
              <option value="Octavos">Octavos</option>
              <option value="Cuartos">Cuartos</option>
              <option value="Semifinal">Semifinal</option>
              <option value="Final">Final</option>
              <option value="Dieciseisavos">Dieciseisavos</option>
            </select>
          </div>

          <div>
            <label className={ADMIN_LABEL_HUD}>Posición en Bracket</label>
            <input
              type="number"
              name="posicion_bracket"
              min={1}
              max={16}
              defaultValue={partida.posicion_bracket ?? ''}
              className={`${ADMIN_INPUT_HUD} font-mono`}
            />
          </div>
        </div>

        <div>
          <label className={ADMIN_LABEL_HUD}>URL del VOD (YouTube / Twitch)</label>
          <input
            type="url"
            name="vod_url"
            defaultValue={partida.vod_url || ''}
            placeholder="https://youtube.com/..."
            className={ADMIN_INPUT_HUD}
          />
        </div>

        <button type="submit" className={`${ADMIN_BTN_PRIMARY} w-full py-3`}>
          <Save className="w-4 h-4" /> Guardar Cambios
        </button>
      </form>
    </div>
  )
}
