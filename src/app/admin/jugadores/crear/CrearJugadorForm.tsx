'use client'

import { useActionState, useState } from 'react'
import { Save } from 'lucide-react'
import type { Equipo } from '@/types/database'
import { createJugadorAction, type JugadorFormState } from '@/actions/jugadores'
import {
  ADMIN_ALERT_ERROR,
  ADMIN_BTN_PRIMARY,
  ADMIN_CARD_HUD,
  ADMIN_INPUT_HUD,
  ADMIN_LABEL_HUD,
  ADMIN_SELECT_HUD,
} from '@/components/admin/admin-styles'

const initialState: JugadorFormState = {}

export function CrearJugadorForm({ equipos }: { equipos: Equipo[] }) {
  const [state, formAction, pending] = useActionState(createJugadorAction, initialState)
  const [tipoRol, setTipoRol] = useState('TITULAR')

  const isStaff = tipoRol === 'COACH' || tipoRol === 'STAFF'

  return (
    <form action={formAction} className={`${ADMIN_CARD_HUD} p-6 space-y-5`}>
      {state.error && <div className={ADMIN_ALERT_ERROR}>{state.error}</div>}

      <div>
        <label className={ADMIN_LABEL_HUD}>Riot ID (Nombre#TAG) *</label>
        <input
          type="text"
          name="nombre_invocador"
          required
          placeholder="Ej: Faker#LAS"
          className={ADMIN_INPUT_HUD}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={ADMIN_LABEL_HUD}>Tipo de Rol *</label>
          <select
            name="tipo_rol"
            value={tipoRol}
            onChange={(e) => setTipoRol(e.target.value)}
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
            disabled={isStaff}
            defaultValue="TOP"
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
        <label className={ADMIN_LABEL_HUD}>Equipo (opcional)</label>
        <select name="equipo_id" defaultValue="" className={ADMIN_SELECT_HUD}>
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
        disabled={pending}
        className={`${ADMIN_BTN_PRIMARY} w-full py-3`}
      >
        <Save className="w-4 h-4" />
        {pending ? 'Creando...' : 'Crear Jugador'}
      </button>
    </form>
  )
}
