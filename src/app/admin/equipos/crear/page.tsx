'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Save } from 'lucide-react'
import { createEquipoAction, type EquipoFormState } from '@/actions/equipos'
import {
  ADMIN_ALERT_ERROR,
  ADMIN_BACK_BTN,
  ADMIN_BTN_PRIMARY,
  ADMIN_CARD_HUD,
  ADMIN_INPUT_HUD,
  ADMIN_LABEL_HUD,
} from '@/components/admin/admin-styles'

const initialState: EquipoFormState = {}

export default function CrearEquipoPage() {
  const [state, formAction, pending] = useActionState(createEquipoAction, initialState)

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3.5">
        <Link href="/admin?tab=equipos" className={ADMIN_BACK_BTN}>
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-brand-cream-muted">
            Equipos // Alta Manual
          </p>
          <h1 className="font-display text-3xl uppercase text-brand-cream-bright leading-none">
            Crear Equipo
          </h1>
        </div>
      </div>

      <form action={formAction} className={`${ADMIN_CARD_HUD} p-6 space-y-5`}>
        {state.error && <div className={ADMIN_ALERT_ERROR}>{state.error}</div>}

        <div>
          <label className={ADMIN_LABEL_HUD}>Nombre del Equipo *</label>
          <input type="text" name="nombre" required className={ADMIN_INPUT_HUD} />
        </div>

        <div>
          <label className={ADMIN_LABEL_HUD}>Siglas (TAG) *</label>
          <input
            type="text"
            name="siglas"
            required
            maxLength={6}
            placeholder="Ej: PDE"
            className={`${ADMIN_INPUT_HUD} font-mono uppercase tracking-widest`}
          />
        </div>

        <div>
          <label className={ADMIN_LABEL_HUD}>Subir Logo (Archivo)</label>
          <input
            type="file"
            name="logo_file"
            accept="image/*"
            className="w-full text-xs font-mono text-brand-cream-muted file:mr-3 file:py-2 file:px-4 file:rounded file:border file:border-white/15 file:bg-black/60 file:text-brand-cream file:font-bold file:uppercase"
          />
        </div>

        <div>
          <label className={ADMIN_LABEL_HUD}>O pegar URL de Logo externa</label>
          <input
            type="url"
            name="logo_url"
            placeholder="https://..."
            className={ADMIN_INPUT_HUD}
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className={`${ADMIN_BTN_PRIMARY} w-full py-3`}
        >
          <Save className="w-4 h-4" />
          {pending ? 'Guardando...' : 'Crear Equipo'}
        </button>
      </form>
    </div>
  )
}
