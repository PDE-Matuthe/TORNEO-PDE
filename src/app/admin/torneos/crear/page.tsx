'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Save } from 'lucide-react'
import { createTorneoAction, type TorneoFormState } from '@/actions/torneos'

const initialState: TorneoFormState = {}

export default function CrearTorneoPage() {
  const [state, formAction, pending] = useActionState(createTorneoAction, initialState)

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/torneos"
          className="p-2 rounded-lg bg-brand-surface border border-brand-border text-brand-cream-muted hover:text-brand-cream-bright"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-2xl font-black uppercase italic text-brand-cream-bright">
          Crear Torneo
        </h1>
      </div>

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
            Nombre del Torneo *
          </label>
          <input
            type="text"
            name="nombre"
            required
            placeholder="Ej: Copa Punilla Deers - Edición 2027"
            className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-3 text-brand-cream focus:outline-none focus:border-brand-cream"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-2">
            Descripción
          </label>
          <textarea
            name="descripcion"
            rows={3}
            className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-3 text-brand-cream focus:outline-none focus:border-brand-cream"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-2">
              Fecha Inicio
            </label>
            <input
              type="date"
              name="fecha_inicio"
              className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-2.5 text-brand-cream text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-2">
              Fecha Fin
            </label>
            <input
              type="date"
              name="fecha_fin"
              className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-2.5 text-brand-cream text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-2">
              Estado
            </label>
            <select
              name="estado"
              defaultValue="PROXIMO"
              className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-2.5 text-brand-cream text-sm"
            >
              <option value="PROXIMO">Próximo</option>
              <option value="EN_CURSO">En Curso</option>
              <option value="FINALIZADO">Finalizado</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div>
            <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-2">
              Precio de Inscripción (ARS)
            </label>
            <input
              type="number"
              name="precio_inscripcion"
              min="0"
              step="100"
              defaultValue="0"
              placeholder="Ej: 15000"
              className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-2.5 text-brand-cream text-sm"
            />
            <p className="text-[11px] text-brand-cream-muted mt-1">
              Dejá en 0 para inscripción sin cargo.
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full bg-brand-cream hover:bg-brand-cream-bright disabled:opacity-50 text-brand-surface-alt font-black uppercase tracking-wider text-sm py-3 rounded-lg inline-flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          {pending ? 'Creando...' : 'Crear y Configurar Equipos'}
        </button>
      </form>
    </div>
  )
}
