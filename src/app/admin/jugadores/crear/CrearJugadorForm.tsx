'use client'

import { useActionState, useState } from 'react'
import { Save } from 'lucide-react'
import type { Equipo } from '@/types/database'
import { createJugadorAction, type JugadorFormState } from '@/actions/jugadores'

const initialState: JugadorFormState = {}

export function CrearJugadorForm({ equipos }: { equipos: Equipo[] }) {
  const [state, formAction, pending] = useActionState(createJugadorAction, initialState)
  const [tipoRol, setTipoRol] = useState('TITULAR')

  const isStaff = tipoRol === 'COACH' || tipoRol === 'STAFF'

  return (
    <form
      action={formAction}
      className="bg-brand-surface border border-brand-border rounded-xl p-6 space-y-5"
    >
      {state.error && (
        <div className="p-3 rounded-lg bg-brand-surface-alt border border-brand-cream text-brand-cream-bright text-sm">
          {state.error}
        </div>
      )}

      <div>
        <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-2">
          Riot ID (Nombre#TAG) *
        </label>
        <input
          type="text"
          name="nombre_invocador"
          required
          placeholder="Ej: Faker#LAS"
          className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-3 text-brand-cream"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-2">
            Tipo de Rol *
          </label>
          <select
            name="tipo_rol"
            value={tipoRol}
            onChange={(e) => setTipoRol(e.target.value)}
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
            disabled={isStaff}
            defaultValue="TOP"
            className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-3 text-brand-cream disabled:opacity-40"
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
          Equipo (opcional)
        </label>
        <select
          name="equipo_id"
          defaultValue=""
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
        disabled={pending}
        className="w-full bg-brand-cream hover:bg-brand-cream-bright disabled:opacity-50 text-brand-surface-alt font-black uppercase tracking-wider text-sm py-3 rounded-lg inline-flex items-center justify-center gap-2"
      >
        <Save className="w-4 h-4" />
        {pending ? 'Creando...' : 'Crear Jugador'}
      </button>
    </form>
  )
}
