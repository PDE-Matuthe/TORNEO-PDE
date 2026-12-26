'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Save } from 'lucide-react'
import { createTorneoAction, type TorneoFormState } from '@/actions/torneos'
import {
  ADMIN_ALERT_ERROR,
  ADMIN_BACK_BTN,
  ADMIN_BTN_PRIMARY,
  ADMIN_CARD_HUD,
  ADMIN_INPUT_HUD,
  ADMIN_LABEL_HUD,
  ADMIN_SELECT_HUD,
} from '@/components/admin/admin-styles'

const initialState: TorneoFormState = {}

export default function CrearTorneoPage() {
  const [state, formAction, pending] = useActionState(createTorneoAction, initialState)

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3.5">
        <Link href="/admin?tab=torneos" className={ADMIN_BACK_BTN}>
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-brand-cream-muted">
            Torneos // Nueva Edición
          </p>
          <h1 className="font-display text-3xl uppercase text-brand-cream-bright leading-none">
            Crear Torneo
          </h1>
        </div>
      </div>

      <form action={formAction} className={`${ADMIN_CARD_HUD} p-6 space-y-5`}>
        {state.error && <div className={ADMIN_ALERT_ERROR}>{state.error}</div>}

        <div>
          <label className={ADMIN_LABEL_HUD}>Nombre del Torneo *</label>
          <input
            type="text"
            name="nombre"
            required
            placeholder="Ej: Copa Punilla Deers - Edición 2027"
            className={ADMIN_INPUT_HUD}
          />
        </div>

        <div>
          <label className={ADMIN_LABEL_HUD}>Descripción</label>
          <textarea
            name="descripcion"
            rows={3}
            className={ADMIN_INPUT_HUD}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={ADMIN_LABEL_HUD}>Fecha Inicio</label>
            <input type="date" name="fecha_inicio" className={ADMIN_INPUT_HUD} />
          </div>
          <div>
            <label className={ADMIN_LABEL_HUD}>Fecha Fin</label>
            <input type="date" name="fecha_fin" className={ADMIN_INPUT_HUD} />
          </div>
          <div>
            <label className={ADMIN_LABEL_HUD}>Estado</label>
            <select name="estado" defaultValue="PROXIMO" className={ADMIN_SELECT_HUD}>
              <option value="PROXIMO">Próximo</option>
              <option value="EN_CURSO">En Curso</option>
              <option value="FINALIZADO">Finalizado</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 items-end">
          <div>
            <label className={ADMIN_LABEL_HUD}>Precio de Inscripción (ARS)</label>
            <input
              type="number"
              name="precio_inscripcion"
              min="0"
              step="100"
              defaultValue="15000"
              placeholder="Ej: 15000"
              className={ADMIN_INPUT_HUD}
            />
            <p className="text-[10px] font-mono text-brand-cream-muted mt-1">
              Dejá en 0 para inscripción sin cargo.
            </p>
          </div>

          <label className="flex items-center gap-2.5 p-3 rounded border border-white/10 bg-black/40 text-xs font-mono text-brand-cream cursor-pointer select-none">
            <input
              type="checkbox"
              name="inscripciones_abiertas"
              value="true"
              defaultChecked
              className="accent-[#e1d9d4]"
            />
            <span>Abrir inscripciones en /inscripcion</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={pending}
          className={`${ADMIN_BTN_PRIMARY} w-full py-3`}
        >
          <Save className="w-4 h-4" />
          {pending ? 'Creando...' : 'Crear y Configurar Equipos'}
        </button>
      </form>
    </div>
  )
}
