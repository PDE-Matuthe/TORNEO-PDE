'use client'

import { useActionState, useState } from 'react'
import { Save } from 'lucide-react'
import type { Equipo, TorneoConConteo } from '@/types/database'
import { createPartidaAction, type PartidaFormState } from '@/actions/partidas'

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
          Torneo *
        </label>
        <select
          name="torneo_id"
          value={selectedTorneo}
          onChange={(e) => setSelectedTorneo(e.target.value)}
          required
          className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-3 text-brand-cream"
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
          <label className="block text-xs font-bold uppercase text-sky-300 mb-2">
            Lado Azul (opcional)
          </label>
          <select
            name="equipo_azul"
            defaultValue=""
            className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-3 text-brand-cream"
          >
            <option value="">Por definir (TBD)</option>
            {equiposDisponibles.map((eq) => (
              <option key={eq.id} value={eq.id}>
                {eq.nombre} ({eq.siglas})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-brand-cream-bright mb-2">
            Lado Rojo (opcional)
          </label>
          <select
            name="equipo_rojo"
            defaultValue=""
            className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-3 text-brand-cream"
          >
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
          <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-2">
            Fecha y Hora (AR) *
          </label>
          <input
            type="datetime-local"
            name="fecha_partida"
            required
            className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-2.5 text-brand-cream text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-2">
            Fase del Torneo
          </label>
          <select
            name="fase_torneo"
            defaultValue="Octavos"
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
            Posición Bracket (1..8)
          </label>
          <input
            type="number"
            name="posicion_bracket"
            min={1}
            max={16}
            placeholder="Ej: 1"
            className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-2.5 text-brand-cream text-sm"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full bg-brand-cream hover:bg-brand-cream-bright disabled:opacity-50 text-brand-surface-alt font-black uppercase tracking-wider text-sm py-3 rounded-lg inline-flex items-center justify-center gap-2"
      >
        <Save className="w-4 h-4" />
        {pending ? 'Programando...' : 'Programar Partida'}
      </button>
    </form>
  )
}
