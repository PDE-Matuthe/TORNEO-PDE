import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Save } from 'lucide-react'
import { getJugadorById } from '@/lib/queries/jugadores'
import { getAllEquipos } from '@/lib/queries/equipos'
import { updateJugadorAction } from '@/actions/jugadores'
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
      <div className="flex items-center gap-3.5">
        <Link href="/admin?tab=jugadores" className={ADMIN_BACK_BTN}>
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-brand-cream-muted">
            Jugadores // Edición
          </p>
          <h1 className="font-display text-3xl uppercase text-brand-cream-bright leading-none">
            Editar Jugador
          </h1>
        </div>
      </div>

      {error && <div className={ADMIN_ALERT_ERROR}>{error}</div>}

      <form
        action={updateJugadorAction.bind(null, id)}
        className={`${ADMIN_CARD_HUD} p-6 space-y-5`}
      >
        <div>
          <label className={ADMIN_LABEL_HUD}>Riot ID (Nombre#TAG) *</label>
          <input
            type="text"
            name="nombre_invocador"
            defaultValue={jugador.nombre_invocador}
            required
            className={ADMIN_INPUT_HUD}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={ADMIN_LABEL_HUD}>Tipo de Rol</label>
            <select
              name="tipo_rol"
              defaultValue={jugador.tipo_rol}
              className={ADMIN_SELECT_HUD}
            >
              <option value="TITULAR">Titular</option>
              <option value="SUPLENTE">Suplente</option>
              <option value="COACH">Coach</option>
              <option value="STAFF">Staff</option>
            </select>
          </div>

          <div>
            <label className={ADMIN_LABEL_HUD}>Posición en Juego</label>
            <select
              name="rol_juego"
              defaultValue={jugador.rol_juego || 'FILL'}
              className={ADMIN_SELECT_HUD}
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
          <label className={ADMIN_LABEL_HUD}>Equipo</label>
          <select
            name="equipo_id"
            defaultValue={jugador.equipo_id || ''}
            className={ADMIN_SELECT_HUD}
          >
            <option value="">Agente Libre</option>
            {equipos.map((e) => (
              <option key={e.id} value={e.id}>
                {e.nombre} ({e.siglas})
              </option>
            ))}
          </select>
        </div>

        <button type="submit" className={`${ADMIN_BTN_PRIMARY} w-full py-3`}>
          <Save className="w-4 h-4" /> Guardar Cambios
        </button>
      </form>
    </div>
  )
}
