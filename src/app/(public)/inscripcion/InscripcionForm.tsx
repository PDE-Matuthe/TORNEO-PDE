'use client'

import { useActionState, useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Users,
  Zap,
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
  splitStoredRiotId,
  type InscripcionEstado,
  type RolJuego,
} from '@/lib/inscripciones-constants'
import { MercadoPagoQrPanel } from '@/components/inscripcion/MercadoPagoQrPanel'
import { RiotPlayerRow } from '@/components/inscripcion/RiotPlayerRow'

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

const INPUT_HUD =
  'w-full bg-black/55 border border-white/15 focus:border-brand-cream focus:shadow-[0_0_18px_rgba(225,217,212,0.16)] rounded px-3.5 py-2.5 text-sm text-brand-cream-bright placeholder:text-brand-cream-muted/35 focus:outline-none transition-all disabled:opacity-60'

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

  const [nombreEquipo, setNombreEquipo] = useState(existing?.nombre_equipo ?? '')
  const [siglasVal, setSiglasVal] = useState(existing?.siglas ?? '')
  const [paisProvincia, setPaisProvincia] = useState(existing?.pais_provincia ?? '')
  const [capitanNombre, setCapitanNombre] = useState(existing?.capitan_nombre ?? '')
  const [discord, setDiscord] = useState(existing?.contacto_discord ?? '')
  const [contactoExtra, setContactoExtra] = useState(existing?.contacto_adicional ?? '')
  const [starterFilled, setStarterFilled] = useState<boolean[]>(() =>
    DEFAULT_STARTER_ROLES.map((_, idx) => {
      const split = splitStoredRiotId(titulares[idx]?.nombre_invocador ?? '')
      return split.gameName.length >= 2 && split.tag.length >= 2
    })
  )

  const equipoDone =
    nombreEquipo.trim().length >= 2 &&
    siglasVal.trim().length >= 2 &&
    paisProvincia.trim().length >= 2
  const capitanDone =
    capitanNombre.trim().length >= 3 &&
    discord.trim().length >= 2 &&
    contactoExtra.trim().length >= 4
  const titularesCount = starterFilled.filter(Boolean).length
  const rosterDone = titularesCount === 5
  const pct = Math.round(
    ((equipoDone ? 25 : nombreEquipo ? 10 : 0) +
      (capitanDone ? 25 : capitanNombre ? 10 : 0) +
      (titularesCount / 5) * 50)
  )

  const isLocked = existing?.estado === 'APROBADO'
  const showQrPanel =
    Boolean(existing) &&
    existing?.estado === 'PENDIENTE_PAGO' &&
    Boolean(existing.mp_qr_data || existing.mp_init_point)

  const steps = [
    { code: '01', label: 'EQUIPO', done: equipoDone },
    { code: '02', label: 'CAPITÁN', done: capitanDone },
    { code: '03', label: `TITULARES (${titularesCount}/5)`, done: rosterDone },
    {
      code: '04',
      label: precioInscripcion > 0 ? 'PAGO QR' : 'ENVÍO',
      done: existing?.estado === 'APROBADO' || existing?.estado === 'PENDIENTE_PAGO',
    },
  ]

  const setStarterValidity = (idx: number, valid: boolean) => {
    setStarterFilled((prev) => {
      if (prev[idx] === valid) return prev
      const next = [...prev]
      next[idx] = valid
      return next
    })
  }

  return (
    <div className="space-y-6">
      {/* Barra HUD de progreso e ignición */}
      {!isLocked && (
        <div className="bg-[#110809]/80 backdrop-blur-2xl border border-brand-cream/20 clip-slash-sm p-4 sm:p-5 space-y-3 shadow-xl">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.25em]">
            <span className="inline-flex items-center gap-1.5 text-brand-cream">
              <Flame
                className={`w-3.5 h-3.5 ${
                  pct >= 100 ? 'text-emerald-300' : 'text-red-400'
                }`}
              />
              <span>
                {pct >= 100 ? 'ESCUADRA LISTA PARA LOCK IN' : 'PROGRESO DE INSCRIPCIÓN'}
              </span>
            </span>
            <span className="font-bold text-brand-cream-bright">{pct}%</span>
          </div>

          <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                pct >= 100
                  ? 'bg-gradient-to-r from-red-500 via-brand-cream to-brand-cream-bright shadow-[0_0_12px_rgba(245,240,235,0.8)]'
                  : 'bg-gradient-to-r from-[#8f1418] via-red-500 to-brand-cream'
              }`}
              style={{ width: `${Math.max(4, pct)}%` }}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {steps.map((step) => (
              <div
                key={step.code}
                className={`px-2.5 py-1.5 rounded border text-[9px] font-mono uppercase tracking-wider flex items-center justify-between transition-all ${
                  step.done
                    ? 'bg-brand-cream/15 border-brand-cream/55 text-brand-cream-bright'
                    : 'bg-black/40 border-white/10 text-brand-cream-muted/70'
                }`}
              >
                <span className="truncate">
                  {step.code} {step.label}
                </span>
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ml-1 ${
                    step.done
                      ? 'bg-emerald-300 shadow-[0_0_6px_#6ee7b7]'
                      : 'bg-white/20'
                  }`}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Banner de estado */}
      {existing && (
        <div
          className={`p-4 border clip-slash-sm backdrop-blur-xl flex items-start gap-3 ${
            existing.estado === 'APROBADO'
              ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-100'
              : existing.estado === 'RECHAZADO'
                ? 'bg-rose-950/60 border-rose-500/50 text-rose-100'
                : existing.estado === 'PENDIENTE_PAGO'
                  ? 'bg-sky-950/60 border-sky-500/50 text-sky-100'
                  : 'bg-amber-950/50 border-amber-500/50 text-amber-100'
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
            <div className="font-mono font-bold uppercase tracking-wider">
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
        <div className="p-3.5 bg-rose-950/75 border border-rose-500/60 text-rose-100 text-sm rounded backdrop-blur-md flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      {state.success && (
        <div className="p-3.5 bg-emerald-950/75 border border-emerald-500/60 text-emerald-100 text-sm rounded backdrop-blur-md flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{state.success}</span>
        </div>
      )}

      <form action={formAction} className="space-y-6">
        <input type="hidden" name="torneo_id" value={torneoId} />

        {/* 1. Equipo y Capitán */}
        <section className="relative bg-[#110809]/85 backdrop-blur-2xl border border-brand-cream/25 clip-slash p-6 sm:p-7 shadow-[0_24px_70px_rgba(0,0,0,0.75)] space-y-5">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-brand-cream/60"
          />
          <h2 className="font-display text-2xl sm:text-3xl uppercase text-brand-cream-bright">
            [01] Datos del equipo y capitán
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-brand-cream-muted">
                Nombre del equipo *
              </span>
              <input
                name="nombre_equipo"
                type="text"
                required
                disabled={isLocked}
                value={nombreEquipo}
                onChange={(e) => setNombreEquipo(e.target.value)}
                placeholder="Ej. Punilla Deers"
                className={INPUT_HUD}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-brand-cream-muted">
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
                  setSiglasVal(
                    e.target.value
                      .toUpperCase()
                      .replace(/[^A-Z0-9]/g, '')
                      .slice(0, MAX_SIGLAS_LEN)
                  )
                }
                placeholder="Ej. PDE"
                className={`${INPUT_HUD} font-mono uppercase tracking-widest`}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-brand-cream-muted">
                País y provincia del equipo *
              </span>
              <input
                name="pais_provincia"
                type="text"
                list="provincias-list"
                required
                disabled={isLocked}
                value={paisProvincia}
                onChange={(e) => setPaisProvincia(e.target.value)}
                placeholder="Ej. Argentina - Córdoba"
                className={INPUT_HUD}
              />
              <datalist id="provincias-list">
                {PROVINCIAS_AR.map((p) => (
                  <option key={p} value={`Argentina - ${p}`} />
                ))}
              </datalist>
            </label>

            <label className="block space-y-1.5">
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-brand-cream-muted">
                Nombre y apellido del capitán *
              </span>
              <input
                name="capitan_nombre"
                type="text"
                required
                disabled={isLocked}
                value={capitanNombre}
                onChange={(e) => setCapitanNombre(e.target.value)}
                placeholder="Ej. Juan Pérez"
                className={INPUT_HUD}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-brand-cream-muted">
                Usuario de Discord del capitán *
              </span>
              <input
                name="contacto_discord"
                type="text"
                required
                disabled={isLocked}
                value={discord}
                onChange={(e) => setDiscord(e.target.value)}
                placeholder="Ej. @tuusuario"
                className={INPUT_HUD}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-brand-cream-muted">
                Contacto adicional (WhatsApp / IG / tel.) *
              </span>
              <input
                name="contacto_adicional"
                type="text"
                required
                disabled={isLocked}
                value={contactoExtra}
                onChange={(e) => setContactoExtra(e.target.value)}
                placeholder="Ej. +54 9 351 123-4567"
                className={INPUT_HUD}
              />
            </label>

            <label className="block space-y-1.5 sm:col-span-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-brand-cream-muted">
                URL del logo del equipo (opcional)
              </span>
              <input
                name="logo_url"
                type="url"
                disabled={isLocked}
                defaultValue={existing?.logo_url ?? ''}
                placeholder="https://..."
                className={INPUT_HUD}
              />
            </label>
          </div>
        </section>

        {/* 2. 5 Titulares obligatorios */}
        <section className="relative bg-[#110809]/85 backdrop-blur-2xl border border-brand-cream/25 clip-slash p-6 sm:p-7 shadow-[0_24px_70px_rgba(0,0,0,0.75)] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl sm:text-3xl uppercase text-brand-cream-bright flex items-center gap-2.5">
              <Users className="w-5 h-5 text-brand-cream" />
              <span>[02] Titulares (5 obligatorios)</span>
            </h2>
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-brand-cream-muted">
              Nick + #TAG obligatorios · Rango informativo
            </span>
          </div>

          <div className="space-y-3">
            {DEFAULT_STARTER_ROLES.map((defaultRol, idx) => {
              const num = idx + 1
              const prev = titulares[idx]
              const split = splitStoredRiotId(prev?.nombre_invocador ?? '')
              return (
                <RiotPlayerRow
                  key={num}
                  prefix={`titular_${num}`}
                  placeholder={num === 1 ? 'Capitán — Nick LoL' : `Titular #${num} — Nick LoL`}
                  required
                  disabled={isLocked}
                  defaultRol={prev?.rol_juego ?? defaultRol}
                  defaultGameName={split.gameName}
                  defaultTag={split.tag}
                  defaultRango={prev?.rango_actual ?? 'Unranked'}
                  onValidityChange={(ok) => setStarterValidity(idx, ok)}
                />
              )
            })}
          </div>
        </section>

        {/* 3. Hasta 2 Suplentes opcionales */}
        <section className="relative bg-[#110809]/85 backdrop-blur-2xl border border-brand-cream/25 clip-slash p-6 sm:p-7 shadow-[0_24px_70px_rgba(0,0,0,0.75)] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl sm:text-3xl uppercase text-brand-cream-bright">
              [03] Suplentes (hasta 2 opcionales)
            </h2>
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-brand-cream-muted">
              Dejar vacío si no aplica
            </span>
          </div>

          <div className="space-y-3">
            {[1, 2].map((num) => {
              const prev = suplentes[num - 1]
              const split = splitStoredRiotId(prev?.nombre_invocador ?? '')
              return (
                <RiotPlayerRow
                  key={num}
                  prefix={`suplente_${num}`}
                  placeholder={`Suplente #${num} (opc.) — Nick LoL`}
                  disabled={isLocked}
                  defaultRol={prev?.rol_juego ?? 'FILL'}
                  defaultGameName={split.gameName}
                  defaultTag={split.tag}
                  defaultRango={prev?.rango_actual ?? 'Unranked'}
                />
              )
            })}
          </div>
        </section>

        {/* 4. Resumen y Lock-In */}
        {!isLocked && (
          <section className="relative bg-[#110809]/90 backdrop-blur-2xl border border-brand-cream/40 clip-slash p-6 sm:p-7 shadow-[0_28px_80px_rgba(0,0,0,0.85)] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-brand-cream/70"
            />
            <div className="space-y-1">
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-brand-cream-muted">
                [04] Valor de inscripción por equipo
              </div>
              <div className="font-display text-4xl uppercase text-brand-cream-bright leading-none">
                {precioInscripcion > 0 ? formatARS(precioInscripcion) : 'SIN CARGO'}
              </div>
              <p className="text-xs text-brand-cream-muted pt-1">
                {precioInscripcion > 0 && mpConfigured
                  ? 'Al confirmar se genera tu QR de Mercado Pago para aprobación automática.'
                  : precioInscripcion > 0
                    ? 'Tu inscripción quedará pendiente hasta confirmar el pago con el staff.'
                    : 'Tu inscripción quedará pendiente hasta que un administrador la apruebe.'}
              </p>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className={`group pde-shimmer-card font-black uppercase tracking-[0.2em] text-xs sm:text-sm px-8 py-4 clip-slash-sm inline-flex items-center justify-center gap-2.5 transition-all shrink-0 disabled:opacity-60 ${
                pct >= 100
                  ? 'bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt shadow-[0_0_28px_rgba(245,240,235,0.34)] hover:-translate-y-0.5'
                  : 'bg-brand-cream/85 hover:bg-brand-cream text-brand-surface-alt shadow-xl'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>
                {isPending
                  ? 'PROCESANDO...'
                  : precioInscripcion > 0 && mpConfigured
                    ? existing
                      ? 'GUARDAR Y GENERAR QR'
                      : 'LOCK IN // PAGAR CON QR'
                    : existing
                      ? 'ACTUALIZAR INSCRIPCIÓN'
                      : 'LOCK IN // ENVIAR INSCRIPCIÓN'}
              </span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </section>
        )}
      </form>
    </div>
  )
}
