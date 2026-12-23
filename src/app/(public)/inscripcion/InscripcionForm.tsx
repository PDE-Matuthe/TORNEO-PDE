'use client'

import { useActionState, useState } from 'react'
import {
  CheckCircle2,
  Clock,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react'
import {
  submitInscripcionAction,
  type InscripcionActionState,
} from '@/actions/inscripciones'
import {
  DEFAULT_STARTER_ROLES,
  formatARS,
  MAX_SIGLAS_LEN,
  PROVINCIAS_AR,
  RANK_OPTIONS,
  ROLE_OPTIONS,
  splitStoredRiotId,
  type InscripcionEstado,
  type RolJuego,
} from '@/lib/inscripciones-constants'
import { MercadoPagoQrPanel } from '@/components/inscripcion/MercadoPagoQrPanel'

export interface ExistingJugador {
  nombre_invocador: string
  rol_juego: RolJuego
  tipo_rol: 'TITULAR' | 'SUPLENTE'
  rango_actual?: string | null
  orden: number
}

export interface ExistingInscripcion {
  id: string
  nombre_equipo: string
  siglas: string
  logo_url: string | null
  pais_provincia: string | null
  capitan_nombre: string | null
  contacto_discord: string | null
  contacto_adicional: string | null
  monto_pago: number | null
  mp_qr_data: string | null
  mp_init_point: string | null
  mp_payment_id: string | null
  estado: InscripcionEstado
  notas_admin: string | null
  jugadores: ExistingJugador[]
}

const initialState: InscripcionActionState = {}

export function InscripcionForm({
  torneoId,
  precioInscripcion,
  mpConfigured,
  existing,
}: {
  torneoId: string
  precioInscripcion: number
  mpConfigured: boolean
  existing: ExistingInscripcion | null
}) {
  const [state, formAction, isPending] = useActionState(
    submitInscripcionAction,
    initialState
  )
  const [siglasVal, setSiglasVal] = useState(existing?.siglas ?? '')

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
  const showQrPanel =
    Boolean(existing) &&
    existing?.estado === 'PENDIENTE_PAGO' &&
    Boolean(existing.mp_qr_data || existing.mp_init_point)

  return (
    <div className="space-y-6">
      {/* Banner de estado */}
      {existing && (
        <div
          className={`p-4 border rounded-lg flex items-start gap-3 ${
            existing.estado === 'APROBADO'
              ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-100'
              : existing.estado === 'RECHAZADO'
                ? 'bg-rose-950/50 border-rose-500/40 text-rose-100'
                : existing.estado === 'PENDIENTE_PAGO'
                  ? 'bg-sky-950/50 border-sky-500/40 text-sky-100'
                  : 'bg-amber-950/40 border-amber-500/40 text-amber-100'
          }`}
        >
          {existing.estado === 'APROBADO' ? (
            <ShieldCheck className="w-5 h-5 mt-0.5 shrink-0 text-emerald-400" />
          ) : existing.estado === 'RECHAZADO' ? (
            <ShieldAlert className="w-5 h-5 mt-0.5 shrink-0 text-rose-400" />
          ) : existing.estado === 'PENDIENTE_PAGO' ? (
            <QrCode className="w-5 h-5 mt-0.5 shrink-0 text-sky-400" />
          ) : (
            <Clock className="w-5 h-5 mt-0.5 shrink-0 text-amber-400" />
          )}
          <div className="text-sm space-y-1">
            <div className="font-bold uppercase tracking-wider">
              Estado de tu inscripción:{' '}
              {existing.estado === 'PENDIENTE_PAGO'
                ? 'PENDIENTE DE PAGO'
                : existing.estado}
            </div>
            {existing.estado === 'PENDIENTE_PAGO' && (
              <p className="text-xs opacity-90">
                Tu equipo ya está guardado. Escaneá el QR de Mercado Pago de abajo para
                aprobar tu cupo automáticamente. Si necesitás corregir datos antes de pagar,
                podés editar el formulario y volver a guardar.
              </p>
            )}
            {existing.estado === 'PENDIENTE' && (
              <p className="text-xs opacity-90">
                Un administrador revisará tu equipo y roster. Podés editar los datos si
                necesitás corregir algo antes de que sea aprobado.
              </p>
            )}
            {existing.estado === 'APROBADO' && (
              <p className="text-xs opacity-90">
                ¡Tu equipo ya está confirmado en el torneo!
                {existing.mp_payment_id ? ` (Pago MP #${existing.mp_payment_id})` : ''} Para
                cambios en el roster, contactá a un administrador.
              </p>
            )}
            {existing.estado === 'RECHAZADO' && (
              <p className="text-xs opacity-90">
                Tu inscripción fue rechazada
                {existing.notas_admin ? `: ${existing.notas_admin}` : '.'} Podés corregirla
                y volver a enviarla.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Panel QR dinámico de Mercado Pago */}
      {showQrPanel && existing && (
        <MercadoPagoQrPanel
          inscripcionId={existing.id}
          nombreEquipo={existing.nombre_equipo}
          montoARS={Number(existing.monto_pago ?? precioInscripcion)}
          qrData={existing.mp_qr_data}
          initPoint={existing.mp_init_point}
        />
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

        {/* 1. Equipo y Capitán */}
        <section className="bg-brand-surface-alt/80 border border-brand-border p-6 space-y-5">
          <h2 className="font-display text-2xl uppercase text-brand-cream-bright">
            1. Datos del equipo y capitán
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
                Abreviación / Siglas (máx. {MAX_SIGLAS_LEN} letras) *
              </span>
              <input
                name="siglas"
                type="text"
                required
                minLength={2}
                maxLength={MAX_SIGLAS_LEN}
                disabled={isLocked}
                value={siglasVal}
                onChange={(e) =>
                  setSiglasVal(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, MAX_SIGLAS_LEN))
                }
                placeholder="Ej. PDE"
                className="w-full bg-brand-obsidian border border-brand-border px-3.5 py-2.5 text-sm font-mono uppercase text-brand-cream-bright focus:border-brand-cream focus:outline-none disabled:opacity-60"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-mono uppercase tracking-wider text-brand-cream-muted">
                País y provincia del equipo *
              </span>
              <input
                name="pais_provincia"
                type="text"
                list="provincias-list"
                required
                disabled={isLocked}
                defaultValue={existing?.pais_provincia ?? ''}
                placeholder="Ej. Argentina - Córdoba"
                className="w-full bg-brand-obsidian border border-brand-border px-3.5 py-2.5 text-sm text-brand-cream-bright focus:border-brand-cream focus:outline-none disabled:opacity-60"
              />
              <datalist id="provincias-list">
                {PROVINCIAS_AR.map((p) => (
                  <option key={p} value={`Argentina - ${p}`} />
                ))}
              </datalist>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-mono uppercase tracking-wider text-brand-cream-muted">
                Nombre y apellido del capitán *
              </span>
              <input
                name="capitan_nombre"
                type="text"
                required
                disabled={isLocked}
                defaultValue={existing?.capitan_nombre ?? ''}
                placeholder="Ej. Juan Pérez"
                className="w-full bg-brand-obsidian border border-brand-border px-3.5 py-2.5 text-sm text-brand-cream-bright focus:border-brand-cream focus:outline-none disabled:opacity-60"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-mono uppercase tracking-wider text-brand-cream-muted">
                Usuario de Discord del capitán *
              </span>
              <input
                name="contacto_discord"
                type="text"
                required
                disabled={isLocked}
                defaultValue={existing?.contacto_discord ?? ''}
                placeholder="Ej. @tuusuario"
                className="w-full bg-brand-obsidian border border-brand-border px-3.5 py-2.5 text-sm text-brand-cream-bright focus:border-brand-cream focus:outline-none disabled:opacity-60"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-mono uppercase tracking-wider text-brand-cream-muted">
                Contacto adicional (WhatsApp / IG / tel.) *
              </span>
              <input
                name="contacto_adicional"
                type="text"
                required
                disabled={isLocked}
                defaultValue={existing?.contacto_adicional ?? ''}
                placeholder="Ej. +54 9 351 123-4567"
                className="w-full bg-brand-obsidian border border-brand-border px-3.5 py-2.5 text-sm text-brand-cream-bright focus:border-brand-cream focus:outline-none disabled:opacity-60"
              />
            </label>

            <label className="block space-y-1.5 sm:col-span-2">
              <span className="text-xs font-mono uppercase tracking-wider text-brand-cream-muted">
                URL del logo del equipo (opcional)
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

        {/* 2. 5 Titulares obligatorios */}
        <section className="bg-brand-surface-alt/80 border border-brand-border p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl uppercase text-brand-cream-bright flex items-center gap-2">
              <Users className="w-5 h-5 text-brand-cream" />
              <span>2. Titulares (5 obligatorios)</span>
            </h2>
            <span className="text-[11px] font-mono uppercase tracking-wider text-brand-cream-muted">
              Nick y #TAG obligatorios · Rango solo informativo
            </span>
          </div>

          <div className="space-y-3">
            {DEFAULT_STARTER_ROLES.map((defaultRol, idx) => {
              const num = idx + 1
              const prev = titulares[idx]
              const split = splitStoredRiotId(prev?.nombre_invocador ?? '')
              return (
                <div
                  key={num}
                  className="grid grid-cols-1 md:grid-cols-[120px_1fr_110px_165px] gap-2.5 items-center bg-black/25 border border-white/5 p-3 rounded"
                >
                  <select
                    name={`titular_${num}_rol`}
                    disabled={isLocked}
                    defaultValue={prev?.rol_juego ?? defaultRol}
                    className="bg-brand-obsidian border border-brand-border px-2.5 py-2.5 text-xs font-mono uppercase text-brand-cream-bright focus:border-brand-cream focus:outline-none disabled:opacity-60"
                  >
                    {ROLE_OPTIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>

                  <input
                    name={`titular_${num}_game`}
                    type="text"
                    required
                    disabled={isLocked}
                    defaultValue={split.gameName}
                    placeholder={num === 1 ? 'Capitán — Nick LoL' : `Titular #${num} — Nick LoL`}
                    className="bg-brand-obsidian border border-brand-border px-3 py-2.5 text-sm text-brand-cream-bright focus:border-brand-cream focus:outline-none disabled:opacity-60"
                  />

                  <input
                    name={`titular_${num}_tag`}
                    type="text"
                    required
                    disabled={isLocked}
                    defaultValue={split.tag}
                    placeholder="#LAS"
                    className="bg-brand-obsidian border border-brand-border px-3 py-2.5 text-sm font-mono text-brand-cream-bright focus:border-brand-cream focus:outline-none disabled:opacity-60"
                  />

                  <select
                    name={`titular_${num}_rango`}
                    disabled={isLocked}
                    defaultValue={prev?.rango_actual ?? 'Unranked'}
                    className="bg-brand-obsidian border border-brand-border px-2.5 py-2.5 text-xs text-brand-cream-bright focus:border-brand-cream focus:outline-none disabled:opacity-60"
                  >
                    {RANK_OPTIONS.map((rank) => (
                      <option key={rank} value={rank}>
                        {rank}
                      </option>
                    ))}
                  </select>
                </div>
              )
            })}
          </div>
        </section>

        {/* 3. Hasta 2 Suplentes opcionales */}
        <section className="bg-brand-surface-alt/80 border border-brand-border p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl uppercase text-brand-cream-bright">
              3. Suplentes (hasta 2 opcionales)
            </h2>
            <span className="text-[11px] font-mono uppercase tracking-wider text-brand-cream-muted">
              Dejar vacío si no aplica
            </span>
          </div>

          <div className="space-y-3">
            {[1, 2].map((num) => {
              const prev = suplentes[num - 1]
              const split = splitStoredRiotId(prev?.nombre_invocador ?? '')
              return (
                <div
                  key={num}
                  className="grid grid-cols-1 md:grid-cols-[120px_1fr_110px_165px] gap-2.5 items-center bg-black/25 border border-white/5 p-3 rounded"
                >
                  <select
                    name={`suplente_${num}_rol`}
                    disabled={isLocked}
                    defaultValue={prev?.rol_juego ?? 'FILL'}
                    className="bg-brand-obsidian border border-brand-border px-2.5 py-2.5 text-xs font-mono uppercase text-brand-cream-bright focus:border-brand-cream focus:outline-none disabled:opacity-60"
                  >
                    {ROLE_OPTIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>

                  <input
                    name={`suplente_${num}_game`}
                    type="text"
                    disabled={isLocked}
                    defaultValue={split.gameName}
                    placeholder={`Suplente #${num} (opc.) — Nick LoL`}
                    className="bg-brand-obsidian border border-brand-border px-3 py-2.5 text-sm text-brand-cream-bright focus:border-brand-cream focus:outline-none disabled:opacity-60"
                  />

                  <input
                    name={`suplente_${num}_tag`}
                    type="text"
                    disabled={isLocked}
                    defaultValue={split.tag}
                    placeholder="#LAS"
                    className="bg-brand-obsidian border border-brand-border px-3 py-2.5 text-sm font-mono text-brand-cream-bright focus:border-brand-cream focus:outline-none disabled:opacity-60"
                  />

                  <select
                    name={`suplente_${num}_rango`}
                    disabled={isLocked}
                    defaultValue={prev?.rango_actual ?? 'Unranked'}
                    className="bg-brand-obsidian border border-brand-border px-2.5 py-2.5 text-xs text-brand-cream-bright focus:border-brand-cream focus:outline-none disabled:opacity-60"
                  >
                    {RANK_OPTIONS.map((rank) => (
                      <option key={rank} value={rank}>
                        {rank}
                      </option>
                    ))}
                  </select>
                </div>
              )
            })}
          </div>
        </section>

        {/* 4. Resumen de pago */}
        {!isLocked && (
          <section className="bg-brand-surface-alt/80 border border-brand-cream/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-brand-cream-muted">
                4. Valor de inscripción por equipo
              </div>
              <div className="font-display text-3xl uppercase text-brand-cream-bright">
                {precioInscripcion > 0 ? formatARS(precioInscripcion) : 'SIN CARGO'}
              </div>
              <p className="text-xs text-brand-cream-muted">
                {precioInscripcion > 0 && mpConfigured
                  ? 'Al enviar se generará tu QR de Mercado Pago para aprobación automática.'
                  : precioInscripcion > 0
                    ? 'La inscripción quedará pendiente hasta confirmar el pago con el staff.'
                    : 'La inscripción quedará pendiente hasta que el administrador la apruebe.'}
              </p>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt font-black uppercase tracking-widest text-xs sm:text-sm px-8 py-4 clip-slash-sm shadow-xl transition-transform hover:-translate-y-0.5 disabled:opacity-60 shrink-0"
            >
              {isPending
                ? 'Procesando...'
                : precioInscripcion > 0 && mpConfigured
                  ? existing
                    ? 'Guardar y Generar QR'
                    : 'Continuar al Pago QR'
                  : existing
                    ? 'Actualizar Inscripción'
                    : 'Enviar Inscripción'}
            </button>
          </section>
        )}
      </form>
    </div>
  )
}
