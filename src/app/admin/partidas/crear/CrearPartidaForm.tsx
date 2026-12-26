'use client'

import { useActionState, useState } from 'react'
import { Save } from 'lucide-react'
import type { Equipo, TorneoConConteo } from '@/types/database'
import { createPartidaAction, type PartidaFormState } from '@/actions/partidas'
import {
  ADMIN_ALERT_ERROR,
  ADMIN_BTN_PRIMARY,
  ADMIN_CARD_HUD,
  ADMIN_INPUT_HUD,
  ADMIN_LABEL_HUD,
  ADMIN_SELECT_HUD,
} from '@/components/admin/admin-styles'

const initialState: PartidaFormState = {}

export function CrearPartidaForm({
  torneos,
  equiposByTorneo,
  allEquipos,
}: {
  torneos: TorneoConConteo[]
  equiposByTorneo: Record<string, Equipo[]>
  allEquipos: Equipo[]
}) {
  const [state, formAction, pending] = useActionState(createPartidaAction, initialState)
  const defaultTorneo = torneos.find((t) => t.activo)?.id || torneos[0]?.id || ''
  const [selectedTorneo, setSelectedTorneo] = useState(defaultTorneo)

  const equiposDisponibles =
    (selectedTorneo && equiposByTorneo[selectedTorneo]?.length > 0
      ? equiposByTorneo[selectedTorneo]
      : allEquipos) || []

  return (
    <form action={formAction} className={`${ADMIN_CARD_HUD} p-6 space-y-5`}>
      {state.error && <div className={ADMIN_ALERT_ERROR}>{state.error}</div>}

      <div>
        <label className={ADMIN_LABEL_HUD}>Torneo *</label>
        <select
          name="torneo_id"
          value={selectedTorneo}
          onChange={(e) => setSelectedTorneo(e.target.value)}
          required
          className={ADMIN_SELECT_HUD}
        >
          <option value="" disabled>
            Seleccionar torneo...
          </option>
          {torneos.map((t) => (
            <option key={t.id} value={t.id}>
              {t.nombre} {t.activo ? '(Activo)' : ''}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-sky-300 mb-1.5">
            Lado Azul (opcional)
          </label>
          <select name="equipo_azul" defaultValue="" className={ADMIN_SELECT_HUD}>
            <option value="">Por definir (TBD)</option>
            {equiposDisponibles.map((eq) => (
              <option key={eq.id} value={eq.id}>
                {eq.nombre} ({eq.siglas})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-rose-300 mb-1.5">
            Lado Rojo (opcional)
          </label>
          <select name="equipo_rojo" defaultValue="" className={ADMIN_SELECT_HUD}>
            <option value="">Por definir (TBD)</option>
            {equiposDisponibles.map((eq) => (
              <option key={eq.id} value={eq.id}>
                {eq.nombre} ({eq.siglas})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className={ADMIN_LABEL_HUD}>Fecha y Hora (AR) *</label>
          <input
            type="datetime-local"
            name="fecha_partida"
            required
            className={`${ADMIN_INPUT_HUD} text-xs`}
          />
        </div>

        <div>
          <label className={ADMIN_LABEL_HUD}>Fase del Torneo</label>
          <select name="fase_torneo" defaultValue="Octavos" className={ADMIN_SELECT_HUD}>
            <option value="Octavos">Octavos</option>
            <option value="Cuartos">Cuartos</option>
            <option value="Semifinal">Semifinal</option>
            <option value="Final">Final</option>
            <option value="Dieciseisavos">Dieciseisavos</option>
          </select>
        </div>

        <div>
          <label className={ADMIN_LABEL_HUD}>Posición Bracket</label>
          <input
            type="number"
            name="posicion_bracket"
            min={1}
            max={16}
            placeholder="Ej: 1"
            className={`${ADMIN_INPUT_HUD} font-mono`}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className={`${ADMIN_BTN_PRIMARY} w-full py-3`}
      >
        <Save className="w-4 h-4" />
        {pending ? 'Programando...' : 'Programar Partida'}
      </button>
    </form>
  )
}
