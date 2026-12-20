'use client'

import { useActionState } from 'react'
import { CheckCircle2, Clock, ShieldAlert, ShieldCheck, Users } from 'lucide-react'
import {
  submitInscripcionAction,
  type InscripcionActionState,
  type RolJuego,
} from '@/actions/inscripciones'

export interface ExistingJugador {
  nombre_invocador: string
  rol_juego: RolJuego
  tipo_rol: 'TITULAR' | 'SUPLENTE'
  orden: number
}

export interface ExistingInscripcion {
  id: string
  nombre_equipo: string
  siglas: string
  logo_url: string | null
  contacto_discord: string | null
  estado: 'PENDIENTE' | 'APROBADO' | 'RECHAZADO'
  notas_admin: string | null
  jugadores: ExistingJugador[]
}

const DEFAULT_ROLES: RolJuego[] = ['TOP', 'JUNGLE', 'MID', 'ADC', 'SUPPORT']
const ROLE_OPTIONS: RolJuego[] = ['TOP', 'JUNGLE', 'MID', 'ADC', 'SUPPORT', 'FILL']

const initialState: InscripcionActionState = {}

export function InscripcionForm({
  torneoId,
  existing,
}: {
  torneoId: string
  existing: ExistingInscripcion | null
}) {
  const [state, formAction, isPending] = useActionState(
    submitInscripcionAction,
    initialState
  )

  const titulares = existing
    ? existing.jugadores
        .filter((j) => j.tipo_rol === 'TITULAR')
        .sort((a, b) => a.orden - b.orden)
    : []
  const suplentes = existing
    ? existing.jugadores
        .filter((j) => j.tipo_rol === 'SUPLENTE')
        .sort((a, b) => a.orden - b.orden)
    : []

  const isLocked = existing?.estado === 'APROBADO'

  return (
    <div className="space-y-6">
      {existing && (
        <div
          className={`p-4 border rounded-lg flex items-start gap-3 ${
            existing.estado === 'APROBADO'
              ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-100'
              : existing.estado === 'RECHAZADO'
                ? 'bg-rose-950/50 border-rose-500/40 text-rose-100'
                : 'bg-amber-950/40 border-amber-500/40 text-amber-100'
          }`}
        >
          {existing.estado === 'APROBADO' ? (
            <ShieldCheck className="w-5 h-5 mt-0.5 shrink-0 text-emerald-400" />
          ) : existing.estado === 'RECHAZADO' ? (
            <ShieldAlert className="w-5 h-5 mt-0.5 shrink-0 text-rose-400" />
          ) : (
            <Clock className="w-5 h-5 mt-0.5 shrink-0 text-amber-400" />
          )}
          <div className="text-sm space-y-1">
            <div className="font-bold uppercase tracking-wider">
              Estado de tu inscripción: {existing.estado}
            </div>
            {existing.estado === 'PENDIENTE' && (
              <p className="text-xs opacity-90">
                Un administrador revisará tu equipo y roster. Podés editar los datos si necesitas corregir algo antes de que sea aprobado.
              </p>
            )}
            {existing.estado === 'APROBADO' && (
              <p className="text-xs opacity-90">
                ¡Tu equipo ya está confirmado en el torneo! Para cambios en el roster, contactá a un administrador.
              </p>
            )}
            {existing.estado === 'RECHAZADO' && (
              <p className="text-xs opacity-90">
                Tu inscripción fue rechazada
                {existing.notas_admin ? `: ${existing.notas_admin}` : '.'} Podés corregirla y volver a enviarla.
              </p>
            )}
          </div>
        </div>
      )}

      {state.error && (
        <div className="p-3.5 bg-rose-950/70 border border-rose-500/50 text-rose-100 text-sm rounded">
          {state.error}
        </div>
      )}

      {state.success && (
        <div className="p-3.5 bg-emerald-950/70 border border-emerald-500/50 text-emerald-100 text-sm rounded flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{state.success}</span>
        </div>
      )}

      <form action={formAction} className="space-y-8">
        <input type="hidden" name="torneo_id" value={torneoId} />

        {/* Datos del equipo */}
        <section className="bg-brand-surface-alt/80 border border-brand-border p-6 space-y-5">
          <h2 className="font-display text-2xl uppercase text-brand-cream-bright">
            1. Datos del equipo
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-mono uppercase tracking-wider text-brand-cream-muted">
                Nombre del equipo *
              </span>
              <input
                name="nombre_equipo"
                type="text"
                required
                disabled={isLocked}
                defaultValue={existing?.nombre_equipo ?? ''}
                placeholder="Ej. Punilla Deers"
                className="w-full bg-brand-obsidian border border-brand-border px-3.5 py-2.5 text-sm text-brand-cream-bright focus:border-brand-cream focus:outline-none disabled:opacity-60"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-mono uppercase tracking-wider text-brand-cream-muted">
                Siglas / Tag (2 a 6 letras) *
              </span>
              <input
                name="siglas"
                type="text"
                required
                minLength={2}
                maxLength={6}
                disabled={isLocked}
                defaultValue={existing?.siglas ?? ''}
                placeholder="Ej. PDE"
                className="w-full bg-brand-obsidian border border-brand-border px-3.5 py-2.5 text-sm uppercase text-brand-cream-bright focus:border-brand-cream focus:outline-none disabled:opacity-60"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-mono uppercase tracking-wider text-brand-cream-muted">
                Contacto Discord del capitán
              </span>
              <input
                name="contacto_discord"
                type="text"
                disabled={isLocked}
                defaultValue={existing?.contacto_discord ?? ''}
                placeholder="Ej. usuario#0000 o @usuario"
                className="w-full bg-brand-obsidian border border-brand-border px-3.5 py-2.5 text-sm text-brand-cream-bright focus:border-brand-cream focus:outline-none disabled:opacity-60"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-mono uppercase tracking-wider text-brand-cream-muted">
                URL del logo (opcional)
              </span>
              <input
                name="logo_url"
                type="url"
                disabled={isLocked}
                defaultValue={existing?.logo_url ?? ''}
                placeholder="https://..."
                className="w-full bg-brand-obsidian border border-brand-border px-3.5 py-2.5 text-sm text-brand-cream-bright focus:border-brand-cream focus:outline-none disabled:opacity-60"
              />
            </label>
          </div>
        </section>

        {/* 5 Titulares obligatorios */}
        <section className="bg-brand-surface-alt/80 border border-brand-border p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl uppercase text-brand-cream-bright flex items-center gap-2">
              <Users className="w-5 h-5 text-brand-cream" />
              <span>2. Titulares (5 obligatorios)</span>
            </h2>
            <span className="text-[11px] font-mono uppercase tracking-wider text-brand-cream-muted">
              Riot ID completo
            </span>
          </div>

          <div className="space-y-3">
            {DEFAULT_ROLES.map((defaultRol, idx) => {
              const num = idx + 1
              const prev = titulares[idx]
              return (
                <div
                  key={num}
                  className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-3 items-center"
                >
                  <select
                    name={`titular_${num}_rol`}
                    disabled={isLocked}
                    defaultValue={prev?.rol_juego ?? defaultRol}
                    className="bg-brand-obsidian border border-brand-border px-3 py-2.5 text-xs font-mono uppercase text-brand-cream-bright focus:border-brand-cream focus:outline-none disabled:opacity-60"
                  >
                    {ROLE_OPTIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <input
                    name={`titular_${num}_nombre`}
                    type="text"
                    required
                    disabled={isLocked}
                    defaultValue={prev?.nombre_invocador ?? ''}
                    placeholder={`Titular #${num} — Ej. Invocador#LAS`}
                    className="bg-brand-obsidian border border-brand-border px-3.5 py-2.5 text-sm text-brand-cream-bright focus:border-brand-cream focus:outline-none disabled:opacity-60"
                  />
                </div>
              )
            })}
          </div>
        </section>

        {/* Hasta 2 Suplentes opcionales */}
        <section className="bg-brand-surface-alt/80 border border-brand-border p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl uppercase text-brand-cream-bright">
              3. Suplentes (hasta 2 opcionales)
            </h2>
            <span className="text-[11px] font-mono uppercase tracking-wider text-brand-cream-muted">
              Opcional
            </span>
          </div>

          <div className="space-y-3">
            {[1, 2].map((num) => {
              const prev = suplentes[num - 1]
              return (
                <div
                  key={num}
                  className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-3 items-center"
                >
                  <select
                    name={`suplente_${num}_rol`}
                    disabled={isLocked}
                    defaultValue={prev?.rol_juego ?? 'FILL'}
                    className="bg-brand-obsidian border border-brand-border px-3 py-2.5 text-xs font-mono uppercase text-brand-cream-bright focus:border-brand-cream focus:outline-none disabled:opacity-60"
                  >
                    {ROLE_OPTIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <input
                    name={`suplente_${num}_nombre`}
                    type="text"
                    disabled={isLocked}
                    defaultValue={prev?.nombre_invocador ?? ''}
                    placeholder={`Suplente #${num} (opcional) — Ej. Invocador#LAS`}
                    className="bg-brand-obsidian border border-brand-border px-3.5 py-2.5 text-sm text-brand-cream-bright focus:border-brand-cream focus:outline-none disabled:opacity-60"
                  />
                </div>
              )
            })}
          </div>
        </section>

        {!isLocked && (
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt font-black uppercase tracking-widest text-xs sm:text-sm px-8 py-4 clip-slash-sm shadow-xl transition-transform hover:-translate-y-0.5 disabled:opacity-60"
            >
              {isPending
                ? 'Enviando...'
                : existing
                  ? 'Actualizar Inscripción'
                  : 'Enviar Inscripción'}
            </button>
          </div>
        )}
      </form>
    </div>
  )
}
