'use client'

import { useActionState, useState } from 'react'
import { CheckCircle2, Gamepad2, Image as ImageIcon, Save, ShieldAlert, User } from 'lucide-react'
import { updateProfileAction, type ProfileActionState } from '@/actions/profile'

const initialState: ProfileActionState = {}

interface PerfilFormProps {
  email: string
  initialNombre: string
  initialRiotId: string
  initialAvatarUrl: string
  isAdmin: boolean
}

const PRESET_AVATARS = [
  { label: 'Ciervo PDE', url: '/images/ciervo-crest.png' },
  { label: 'Logo PDE', url: '/images/logo-pde.jpg' },
]

export function PerfilForm({
  email,
  initialNombre,
  initialRiotId,
  initialAvatarUrl,
  isAdmin,
}: PerfilFormProps) {
  const [state, formAction, pending] = useActionState(updateProfileAction, initialState)
  const [nombre, setNombre] = useState(initialNombre)
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl)

  const initials = (nombre.trim() || email || 'P').slice(0, 2).toUpperCase()

  return (
    <form action={formAction} className="space-y-6">
      {state.error && (
        <div className="p-3.5 rounded bg-rose-950/70 border border-rose-500/60 text-rose-100 text-sm flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      {state.success && (
        <div className="p-3.5 rounded bg-emerald-950/70 border border-emerald-500/60 text-emerald-100 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{state.success}</span>
        </div>
      )}

      {/* Vista previa de avatar */}
      <section className="bg-brand-surface-alt/80 border border-brand-border p-6 flex flex-col sm:flex-row items-center gap-5">
        <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-brand-cream/60 bg-brand-obsidian flex items-center justify-center shrink-0 shadow-xl">
          {avatarUrl.trim() ? (
            <img
              src={avatarUrl.trim()}
              alt={nombre || 'Avatar'}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="font-display text-2xl text-brand-cream-bright">{initials}</span>
          )}
        </div>

        <div className="space-y-2 text-center sm:text-left flex-1 min-w-0">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h2 className="font-display text-2xl uppercase text-brand-cream-bright truncate">
              {nombre.trim() || 'Tu Nombre'}
            </h2>
            <span
              className={`px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-widest rounded border ${
                isAdmin
                  ? 'bg-amber-950/70 border-amber-400/50 text-amber-300'
                  : 'bg-brand-obsidian border-brand-cream/30 text-brand-cream'
              }`}
            >
              {isAdmin ? 'ADMIN' : 'CAPITÁN'}
            </span>
          </div>
          <p className="text-xs font-mono text-brand-cream-muted truncate">{email}</p>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
            {PRESET_AVATARS.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => setAvatarUrl(preset.url)}
                className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded bg-brand-obsidian hover:bg-brand-surface border border-white/15 hover:border-brand-cream/50 text-brand-cream transition-colors"
              >
                Usar {preset.label}
              </button>
            ))}
            {avatarUrl && (
              <button
                type="button"
                onClick={() => setAvatarUrl('')}
                className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded bg-transparent hover:bg-rose-950/40 border border-white/10 text-brand-cream-muted hover:text-rose-200 transition-colors"
              >
                Quitar imagen
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Campos de personalización */}
      <section className="bg-brand-surface-alt/80 border border-brand-border p-6 space-y-4">
        <label className="block space-y-1.5">
          <span className="text-xs font-mono uppercase tracking-wider text-brand-cream-muted inline-flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" />
            Nombre / Apodo visible *
          </span>
          <input
            type="text"
            name="nombre"
            required
            minLength={2}
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Tu apodo"
            className="w-full bg-brand-obsidian border border-brand-border px-3.5 py-2.5 text-sm text-brand-cream-bright focus:border-brand-cream focus:outline-none"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-mono uppercase tracking-wider text-brand-cream-muted inline-flex items-center gap-1.5">
            <Gamepad2 className="w-3.5 h-3.5" />
            Riot ID (opcional)
          </span>
          <input
            type="text"
            name="riot_id"
            defaultValue={initialRiotId}
            placeholder="Invocador#LAS"
            className="w-full bg-brand-obsidian border border-brand-border px-3.5 py-2.5 text-sm text-brand-cream-bright focus:border-brand-cream focus:outline-none"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-mono uppercase tracking-wider text-brand-cream-muted inline-flex items-center gap-1.5">
            <ImageIcon className="w-3.5 h-3.5" />
            URL de foto de perfil (opcional)
          </span>
          <input
            type="text"
            name="avatar_url"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://... o /images/ciervo-crest.png"
            className="w-full bg-brand-obsidian border border-brand-border px-3.5 py-2.5 text-sm text-brand-cream-bright focus:border-brand-cream focus:outline-none"
          />
        </label>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 bg-brand-cream hover:bg-brand-cream-bright disabled:opacity-60 text-brand-surface-alt font-black uppercase tracking-widest text-xs sm:text-sm px-7 py-3.5 clip-slash-sm shadow-xl transition-transform hover:-translate-y-0.5"
        >
          <Save className="w-4 h-4" />
          <span>{pending ? 'Guardando...' : 'Guardar Cambios'}</span>
        </button>
      </div>
    </form>
  )
}
