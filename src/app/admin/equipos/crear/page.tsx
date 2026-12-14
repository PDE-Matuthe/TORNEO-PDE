'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Save } from 'lucide-react'
import { createEquipoAction, type EquipoFormState } from '@/actions/equipos'

const initialState: EquipoFormState = {}

export default function CrearEquipoPage() {
  const [state, formAction, pending] = useActionState(createEquipoAction, initialState)

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/equipos"
          className="p-2 rounded-lg bg-brand-surface border border-brand-border text-brand-cream-muted hover:text-brand-cream-bright"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-2xl font-black uppercase italic text-brand-cream-bright">
          Crear Equipo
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
            Nombre del Equipo *
          </label>
          <input
            type="text"
            name="nombre"
            required
            className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-3 text-brand-cream"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-2">
            Siglas (TAG) *
          </label>
          <input
            type="text"
            name="siglas"
            required
            maxLength={6}
            placeholder="Ej: PDE"
            className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-3 text-brand-cream uppercase"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-2">
            Subir Logo (Supabase Storage)
          </label>
          <input
            type="file"
            name="logo_file"
            accept="image/*"
            className="w-full text-xs text-brand-cream-muted file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-brand-surface-alt file:text-brand-cream file:font-bold"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-brand-cream-muted mb-2">
            O pegar URL de Logo externa
          </label>
          <input
            type="url"
            name="logo_url"
            placeholder="https://..."
            className="w-full bg-brand-surface-alt border border-brand-border rounded-lg p-3 text-brand-cream text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full bg-brand-cream hover:bg-brand-cream-bright disabled:opacity-50 text-brand-surface-alt font-black uppercase tracking-wider text-sm py-3 rounded-lg inline-flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          {pending ? 'Guardando...' : 'Crear Equipo'}
        </button>
      </form>
    </div>
  )
}
