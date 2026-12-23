'use client'

import { useActionState, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  ImagePlus,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Trash2,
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
import {
  RiotPlayerRow,
  type RiotPlayerRowSnapshot,
} from '@/components/inscripcion/RiotPlayerRow'
import {
  TeamHoloCard,
  type TeamHoloPaymentStatus,
} from '@/components/inscripcion/TeamHoloCard'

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
  pagado_at: string | null
  estado: InscripcionEstado
  notas_admin: string | null
  jugadores: ExistingJugador[]
}

interface InscripcionFormProps {
  torneoId: string
  torneoNombre: string
  aprobados: number
  maxEquipos: number
  precioInscripcion: number
  mpConfigured: boolean
  isLocalDemo: boolean
  existing: ExistingInscripcion | null
}

const initialState: InscripcionActionState = {}
const MAX_LOGO_BYTES = 3 * 1024 * 1024
const ALLOWED_LOGO_MIME = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
])

const INPUT_HUD_BASE =
  'w-full bg-black/55 border rounded px-3.5 py-2.5 text-sm text-brand-cream-bright placeholder:text-brand-cream-muted/35 focus:outline-none transition-all disabled:opacity-60'

function getInputClass(valid: boolean, showError: boolean, extra = ''): string {
  if (showError && !valid) {
    return `${INPUT_HUD_BASE} border-rose-500/75 focus:border-rose-400 shadow-[0_0_16px_rgba(244,63,94,0.16)] ${extra}`
  }
  if (valid) {
    return `${INPUT_HUD_BASE} border-emerald-400/50 focus:border-emerald-300 pr-9 ${extra}`
  }
  return `${INPUT_HUD_BASE} border-white/15 focus:border-brand-cream focus:shadow-[0_0_18px_rgba(225,217,212,0.16)] ${extra}`
}

function makeInitialPlayer(
  defaultRol: RolJuego,
  prev?: ExistingJugador
): RiotPlayerRowSnapshot {
  const split = splitStoredRiotId(prev?.nombre_invocador ?? '')
  const valid = split.gameName.length >= 2 && split.tag.length >= 2 && split.tag.length <= 6
  return {
    rol: prev?.rol_juego ?? defaultRol,
    gameName: split.gameName,
    tag: split.tag,
    rango: prev?.rango_actual ?? 'Unranked',
    valid,
    normalized: valid
      ? `${split.gameName.toLowerCase().replace(/\s+/g, '')}#${split.tag.toLowerCase()}`
      : '',
    touched: split.gameName.length > 0 || split.tag.length > 0,
  }
}

export function InscripcionForm({
  torneoId,
  torneoNombre,
  aprobados,
  maxEquipos,
  precioInscripcion,
  mpConfigured,
  isLocalDemo,
  existing,
}: InscripcionFormProps) {
  const [state, formAction, isPending] = useActionState(
    submitInscripcionAction,
    initialState
  )

  const titulares = useMemo(
    () =>
      existing
        ? existing.jugadores
            .filter((j) => j.tipo_rol === 'TITULAR')
            .sort((a, b) => a.orden - b.orden)
        : [],
    [existing]
  )

  const suplentes = useMemo(
    () =>
      existing
        ? existing.jugadores
            .filter((j) => j.tipo_rol === 'SUPLENTE')
            .sort((a, b) => a.orden - b.orden)
        : [],
    [existing]
  )

  const hasPaid = Boolean(existing?.pagado_at || existing?.mp_payment_id)
  const isLocked = existing?.estado === 'APROBADO'

  const initialStep: 1 | 2 | 3 =
    existing &&
    (existing.estado === 'PENDIENTE_PAGO' ||
      existing.estado === 'APROBADO' ||
      hasPaid)
      ? 3
      : 1

  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(initialStep)
  const [step1ErrorMsg, setStep1ErrorMsg] = useState<string | null>(null)
  const [step2ErrorMsg, setStep2ErrorMsg] = useState<string | null>(null)
  const [showStep1Errors, setShowStep1Errors] = useState(false)
  const [showStep2Errors, setShowStep2Errors] = useState(false)
  const [shakeKey, setShakeKey] = useState(0)

  // Campos Paso 1
  const [nombreEquipo, setNombreEquipo] = useState(existing?.nombre_equipo ?? '')
  const [siglasVal, setSiglasVal] = useState(existing?.siglas ?? '')
  const [paisProvincia, setPaisProvincia] = useState(existing?.pais_provincia ?? '')
  const [capitanNombre, setCapitanNombre] = useState(existing?.capitan_nombre ?? '')
  const [discord, setDiscord] = useState(existing?.contacto_discord ?? '')
  const [contactoExtra, setContactoExtra] = useState(existing?.contacto_adicional ?? '')

  // Logo Upload (con preview local + drag & drop)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [logoObjectUrl, setLogoObjectUrl] = useState<string | null>(null)
  const [logoFileMeta, setLogoFileMeta] = useState<{ name: string; sizeKb: number } | null>(null)
  const [logoError, setLogoError] = useState<string | null>(null)
  const [removeExistingLogo, setRemoveExistingLogo] = useState(false)
  const [isDraggingLogo, setIsDraggingLogo] = useState(false)

  useEffect(() => {
    return () => {
      if (logoObjectUrl) {
        URL.revokeObjectURL(logoObjectUrl)
      }
    }
  }, [logoObjectUrl])

  const effectiveLogoPreview =
    logoObjectUrl ?? (!removeExistingLogo ? existing?.logo_url ?? null : null)

  // Estado Paso 2 (5 titulares + 2 suplentes)
  const [starterStates, setStarterStates] = useState<RiotPlayerRowSnapshot[]>(() =>
    DEFAULT_STARTER_ROLES.map((rol, idx) => makeInitialPlayer(rol, titulares[idx]))
  )
  const [subStates, setSubStates] = useState<RiotPlayerRowSnapshot[]>(() => [
    makeInitialPlayer('FILL', suplentes[0]),
    makeInitialPlayer('FILL', suplentes[1]),
  ])

  const updateStarter = useCallback((idx: number, snap: RiotPlayerRowSnapshot) => {
    setStarterStates((prev) => {
      const cur = prev[idx]
      if (
        cur.rol === snap.rol &&
        cur.gameName === snap.gameName &&
        cur.tag === snap.tag &&
        cur.rango === snap.rango &&
        cur.valid === snap.valid &&
        cur.normalized === snap.normalized &&
        cur.touched === snap.touched
      ) {
        return prev
      }
      const next = [...prev]
      next[idx] = snap
      return next
    })
  }, [])

  const updateSub = useCallback((idx: number, snap: RiotPlayerRowSnapshot) => {
    setSubStates((prev) => {
      const cur = prev[idx]
      if (
        cur.rol === snap.rol &&
        cur.gameName === snap.gameName &&
        cur.tag === snap.tag &&
        cur.rango === snap.rango &&
        cur.valid === snap.valid &&
        cur.normalized === snap.normalized &&
        cur.touched === snap.touched
      ) {
        return prev
      }
      const next = [...prev]
      next[idx] = snap
      return next
    })
  }, [])

  // Crear handlers estables por índice para evitar re-renders innecesarios
  const starterHandlers = useMemo(
    () =>
      DEFAULT_STARTER_ROLES.map(
        (_, idx) => (snap: RiotPlayerRowSnapshot) => updateStarter(idx, snap)
      ),
    [updateStarter]
  )
  const subHandlers = useMemo(
    () => [0, 1].map((idx) => (snap: RiotPlayerRowSnapshot) => updateSub(idx, snap)),
    [updateSub]
  )

  // Mantener Paso 3 al recibir respuesta exitosa / generación de QR
  useEffect(() => {
    if (state.pendingPayment || state.success) {
      setCurrentStep(3)
    }
  }, [state.pendingPayment, state.success])

  // Validaciones en vivo Paso 1
  const nombreValid = nombreEquipo.trim().length >= 2
  const siglasValid = siglasVal.trim().length >= 2 && siglasVal.trim().length <= MAX_SIGLAS_LEN
  const regionValid = paisProvincia.trim().length >= 2
  const capitanValid = capitanNombre.trim().length >= 3
  const discordValid = discord.trim().length >= 2
  const contactoValid = contactoExtra.trim().length >= 4
  const step1Done =
    nombreValid && siglasValid && regionValid && capitanValid && discordValid && contactoValid

  // Validación de duplicados en Paso 2 (titulares + suplentes)
  const duplicateNormalized = useMemo(() => {
    const counts = new Map<string, number>()
    for (const p of [...starterStates, ...subStates]) {
      if (!p.valid || !p.normalized) continue
      counts.set(p.normalized, (counts.get(p.normalized) ?? 0) + 1)
    }
    const dups = new Set<string>()
    for (const [key, count] of counts.entries()) {
      if (count > 1) dups.add(key)
    }
    return dups
  }, [starterStates, subStates])

  const hasDuplicates = duplicateNormalized.size > 0
  const validStartersCount = starterStates.filter(
    (s) => s.valid && !duplicateNormalized.has(s.normalized)
  ).length
  const invalidTouchedSub = subStates.some((s) => s.touched && !s.valid)
  const validSubsCount = subStates.filter(
    (s) => s.valid && !duplicateNormalized.has(s.normalized)
  ).length
  const step2Done = validStartersCount === 5 && !hasDuplicates && !invalidTouchedSub

  // Progreso total (0..1) para barra de ignición y TeamHoloCard
  const step1Score =
    [nombreValid, siglasValid, regionValid, capitanValid, discordValid, contactoValid].filter(
      Boolean
    ).length / 6
  const step2Score = validStartersCount / 5
  const progress = Math.min(1, step1Score * 0.45 + step2Score * 0.55)
  const pct = Math.round(progress * 100)

  const paymentStatus: TeamHoloPaymentStatus = existing
    ? existing.estado === 'APROBADO'
      ? 'APPROVED'
      : existing.estado === 'RECHAZADO'
        ? 'REJECTED'
        : hasPaid
          ? 'PAID_WAITING_ADMIN'
          : existing.estado === 'PENDIENTE_PAGO'
            ? 'PENDING_PAYMENT'
            : 'DRAFT'
    : 'DRAFT'

  const showQrPanel =
    Boolean(existing) &&
    precioInscripcion > 0 &&
    (existing?.estado === 'PENDIENTE_PAGO' ||
      existing?.estado === 'APROBADO' ||
      hasPaid)

  const applyLogoFile = (file: File | null) => {
    setLogoError(null)
    if (!file) return

    const lowerName = file.name.toLowerCase()
    const extValid = ['.png', '.jpg', '.jpeg', '.webp', '.svg'].some((ext) =>
      lowerName.endsWith(ext)
    )
    if (!ALLOWED_LOGO_MIME.has(file.type.toLowerCase()) && !extValid) {
      setLogoError('Formato no soportado. Subí un archivo PNG, JPG, WEBP o SVG.')
      return
    }
    if (file.size > MAX_LOGO_BYTES) {
      setLogoError('El logo supera los 3 MB máximos permitidos.')
      return
    }

    if (logoObjectUrl) URL.revokeObjectURL(logoObjectUrl)
    setLogoObjectUrl(URL.createObjectURL(file))
    setLogoFileMeta({ name: file.name, sizeKb: Math.max(1, Math.round(file.size / 1024)) })
    setRemoveExistingLogo(false)
  }

  const handleLogoInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    applyLogoFile(file)
  }

  const handleLogoDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDraggingLogo(false)
    if (isLocked) return
    const file = e.dataTransfer.files?.[0] ?? null
    if (!file || !fileInputRef.current) return
    applyLogoFile(file)
    try {
      const dt = new DataTransfer()
      dt.items.add(file)
      fileInputRef.current.files = dt.files
    } catch {
      // Navegadores antiguos que no permiten asignar files
    }
  }

  const handleClearLogo = () => {
    setLogoError(null)
    if (logoObjectUrl) URL.revokeObjectURL(logoObjectUrl)
    setLogoObjectUrl(null)
    setLogoFileMeta(null)
    setRemoveExistingLogo(true)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const triggerShake = () => setShakeKey((k) => k + 1)

  const goToStep = (target: 1 | 2 | 3) => {
    if (target <= currentStep) {
      setStep1ErrorMsg(null)
      setStep2ErrorMsg(null)
      setCurrentStep(target)
      return
    }

    if (target >= 2 && !step1Done) {
      setShowStep1Errors(true)
      setStep1ErrorMsg('Completá todos los campos obligatorios del equipo y capitán para continuar.')
      triggerShake()
      setCurrentStep(1)
      return
    }

    if (target === 3 && !step2Done) {
      setShowStep2Errors(true)
      if (hasDuplicates) {
        setStep2ErrorMsg('Hay jugadores repetidos dentro de tu equipo. Corregí los Riot IDs duplicados.')
      } else if (invalidTouchedSub) {
        setStep2ErrorMsg('Si cargás un suplente, completá Nick y #TAG válidos o dejá ambos vacíos.')
      } else {
        setStep2ErrorMsg('Completá los 5 titulares obligatorios (Nick + #TAG) para avanzar al pago.')
      }
      triggerShake()
      setCurrentStep(2)
      return
    }

    setStep1ErrorMsg(null)
    setStep2ErrorMsg(null)
    setCurrentStep(target)
  }

  const stepTabs: Array<{ num: 1 | 2 | 3; code: string; label: string; done: boolean }> = [
    { num: 1, code: '01', label: 'EQUIPO & CAPITÁN', done: step1Done },
    { num: 2, code: '02', label: `ROSTER (${validStartersCount}/5)`, done: step2Done },
    {
      num: 3,
      code: '03',
      label: precioInscripcion > 0 ? 'VALOR & QR' : 'RESUMEN & ENVÍO',
      done: paymentStatus === 'APPROVED' || paymentStatus === 'PAID_WAITING_ADMIN',
    },
  ]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-10 items-start">
      {/* COLUMNA IZQUIERDA: Titular + Credencial Holográfica 3D de Escuadra */}
      <aside className="lg:col-span-5 lg:sticky lg:top-8 space-y-6 order-2 lg:order-1">
        <div className="space-y-3.5">
          <span className="inline-flex items-center gap-2 px-3 py-1 bg-brand-surface-alt/90 border border-brand-cream/35 clip-slash-sm text-[10px] font-mono font-bold uppercase tracking-[0.24em] text-brand-cream-bright">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
            <span>{torneoNombre} {'//'} 32 EQUIPOS BO1</span>
          </span>

          <h1 className="font-display text-4xl sm:text-5xl xl:text-[54px] uppercase tracking-tight leading-[0.9] text-brand-cream-bright drop-shadow-[0_8px_28px_rgba(0,0,0,0.85)]">
            <span>INSCRIBÍ TU </span>
            <span className="text-outline-cream">ESCUADRA</span>
          </h1>

          <p className="text-xs sm:text-sm text-brand-cream/85 max-w-md leading-relaxed bg-black/45 backdrop-blur-sm px-3.5 py-2.5 border-l-2 border-brand-cream">
            Completá los 3 pasos y observá cómo tu pase oficial cobra vida en tiempo real.
            El pago acreditado reserva tu revisión; la aprobación final es decisión del Admin.
          </p>
        </div>

        <TeamHoloCard
          torneoNombre={torneoNombre}
          aprobados={aprobados}
          maxEquipos={maxEquipos}
          currentStep={currentStep}
          progress={progress}
          logoPreviewUrl={effectiveLogoPreview}
          nombreEquipo={nombreEquipo}
          siglas={siglasVal}
          paisProvincia={paisProvincia}
          capitanNombre={capitanNombre}
          discord={discord}
          starters={starterStates.map((s) => ({
            rol: s.rol,
            gameName: s.gameName,
            tag: s.tag,
            rango: s.rango,
            valid: s.valid,
            isDuplicate: s.valid && duplicateNormalized.has(s.normalized),
          }))}
          suplentesCount={validSubsCount}
          paymentStatus={paymentStatus}
        />

        {/* Banner de estado compacto */}
        {existing && (
          <div
            className={`p-3.5 border clip-slash-sm backdrop-blur-xl flex items-start gap-2.5 text-xs ${
              existing.estado === 'APROBADO'
                ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-100'
                : existing.estado === 'RECHAZADO'
                  ? 'bg-rose-950/60 border-rose-500/50 text-rose-100'
                  : hasPaid
                    ? 'bg-emerald-950/50 border-emerald-400/50 text-emerald-100'
                    : existing.estado === 'PENDIENTE_PAGO'
                      ? 'bg-sky-950/60 border-sky-500/50 text-sky-100'
                      : 'bg-amber-950/50 border-amber-500/50 text-amber-100'
            }`}
          >
            {existing.estado === 'APROBADO' ? (
              <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-emerald-400" />
            ) : existing.estado === 'RECHAZADO' ? (
              <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0 text-rose-400" />
            ) : hasPaid ? (
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-300" />
            ) : existing.estado === 'PENDIENTE_PAGO' ? (
              <QrCode className="w-4 h-4 mt-0.5 shrink-0 text-sky-400" />
            ) : (
              <Clock className="w-4 h-4 mt-0.5 shrink-0 text-amber-400" />
            )}
            <div className="space-y-0.5">
              <div className="font-mono font-bold uppercase tracking-wider text-[11px]">
                {existing.estado === 'APROBADO'
                  ? 'Estado: Confirmado en el torneo'
                  : existing.estado === 'RECHAZADO'
                    ? 'Estado: Inscripción rechazada'
                    : hasPaid
                      ? 'Pago aprobado · En espera del Admin'
                      : existing.estado === 'PENDIENTE_PAGO'
                        ? 'Estado: Pendiente de pago QR'
                        : 'Estado: Pendiente de revisión'}
              </div>
              {existing.estado === 'RECHAZADO' && existing.notas_admin && (
                <p className="opacity-90">{existing.notas_admin}</p>
              )}
            </div>
          </div>
        )}
      </aside>

      {/* COLUMNA DERECHA: Monolito táctico esmerilado con Wizard de 3 Pasos */}
      <section className="lg:col-span-7 order-1 lg:order-2">
        <div
          key={shakeKey}
          className={`relative bg-[#110809]/85 backdrop-blur-2xl border border-brand-cream/25 clip-slash p-5 sm:p-7 shadow-[0_28px_80px_rgba(0,0,0,0.85)] space-y-6 ${
            shakeKey > 0 ? 'animate-pde-shake' : ''
          }`}
        >
          {/* Esquinas técnicas broadcast */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-brand-cream/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-brand-cream/70"
          />

          {/* Header HUD: Ignición + Matriz LED de 3 pasos clickeables */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.25em]">
                <span className="inline-flex items-center gap-1.5 text-brand-cream">
                  <Flame
                    className={`w-3.5 h-3.5 ${
                      pct >= 100 ? 'text-emerald-300' : 'text-red-400'
                    }`}
                  />
                  <span>
                    {pct >= 100
                      ? 'ESCUADRA LISTA PARA LOCK IN'
                      : `PASO ${currentStep} DE 3 // IGNICIÓN`}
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
                  style={{ width: `${Math.max(6, pct)}%` }}
                />
              </div>
            </div>

            <nav
              aria-label="Pasos de inscripción"
              className="grid grid-cols-3 gap-1.5 p-1 bg-black/55 border border-white/10 clip-slash-sm"
            >
              {stepTabs.map((tab) => {
                const isActive = currentStep === tab.num
                return (
                  <button
                    key={tab.num}
                    type="button"
                    onClick={() => goToStep(tab.num)}
                    className={`px-2 sm:px-3 py-2.5 clip-slash-sm text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-wider flex items-center justify-between gap-1 transition-all ${
                      isActive
                        ? 'bg-brand-cream text-brand-surface-alt shadow-lg'
                        : tab.done
                          ? 'bg-brand-cream/10 text-brand-cream-bright hover:bg-brand-cream/20'
                          : 'text-brand-cream-muted/70 hover:text-brand-cream-bright hover:bg-white/5'
                    }`}
                  >
                    <span className="truncate">
                      {tab.code} {tab.label}
                    </span>
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        tab.done
                          ? isActive
                            ? 'bg-emerald-700'
                            : 'bg-emerald-300 shadow-[0_0_6px_#6ee7b7]'
                          : isActive
                            ? 'bg-red-600 animate-pulse'
                            : 'bg-white/20'
                      }`}
                    />
                  </button>
                )
              })}
            </nav>
          </div>

          {state.error && (
            <div className="p-3.5 bg-rose-950/75 border border-rose-500/60 text-rose-100 text-xs sm:text-sm rounded flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{state.error}</span>
            </div>
          )}

          {state.success && (
            <div className="p-3.5 bg-emerald-950/75 border border-emerald-500/60 text-emerald-100 text-xs sm:text-sm rounded flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{state.success}</span>
            </div>
          )}

          {/* Formulario único — todos los pasos permanecen montados para preservar FormData y logo_file */}
          <form action={formAction} className="space-y-5">
            <input type="hidden" name="torneo_id" value={torneoId} />
            <input
              type="hidden"
              name="existing_logo_url"
              value={existing?.logo_url ?? ''}
            />
            <input
              type="hidden"
              name="remove_logo"
              value={removeExistingLogo ? '1' : '0'}
            />

            {/* ===================== PASO 1: EQUIPO Y CAPITÁN + LOGO UPLOAD ===================== */}
            <div className={currentStep === 1 ? 'space-y-5 animate-slash-in' : 'hidden'}>
              <div className="space-y-1 border-b border-white/10 pb-3">
                <h2 className="font-display text-2xl sm:text-3xl uppercase text-brand-cream-bright leading-none">
                  [01] Datos del equipo y capitán
                </h2>
                <p className="text-xs text-brand-cream-muted">
                  Subí el logo oficial de tu equipo y completá la información de contacto.
                </p>
              </div>

              {step1ErrorMsg && (
                <div className="p-3 rounded bg-rose-950/65 border border-rose-500/55 text-xs text-rose-100 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{step1ErrorMsg}</span>
                </div>
              )}

              {/* Uploader Drag & Drop de Logo */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-brand-cream-muted">
                  Logo del equipo (PNG, JPG, WEBP o SVG · máx. 3 MB)
                </span>

                <div
                  onDragOver={(e) => {
                    e.preventDefault()
                    if (!isLocked) setIsDraggingLogo(true)
                  }}
                  onDragLeave={() => setIsDraggingLogo(false)}
                  onDrop={handleLogoDrop}
                  onClick={() => !isLocked && fileInputRef.current?.click()}
                  className={`relative rounded-xl border-2 border-dashed p-4 flex flex-col sm:flex-row items-center gap-4 transition-all cursor-pointer ${
                    isLocked
                      ? 'opacity-65 cursor-not-allowed border-white/10 bg-black/30'
                      : logoError
                        ? 'border-rose-500/70 bg-rose-950/25'
                        : isDraggingLogo
                          ? 'border-brand-cream bg-brand-cream/10 scale-[1.01]'
                          : effectiveLogoPreview
                            ? 'border-emerald-400/45 bg-emerald-950/15 hover:border-emerald-300/70'
                            : 'border-white/20 bg-black/40 hover:border-brand-cream/55 hover:bg-white/[0.03]'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    name="logo_file"
                    disabled={isLocked}
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={handleLogoInputChange}
                    className="sr-only"
                  />

                  <div className="w-16 h-16 rounded-xl border border-white/15 bg-black/60 overflow-hidden flex items-center justify-center shrink-0">
                    {effectiveLogoPreview ? (
                      <img
                        src={effectiveLogoPreview}
                        alt="Preview logo"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImagePlus className="w-6 h-6 text-brand-cream-muted" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 text-center sm:text-left space-y-0.5">
                    <div className="text-xs font-bold text-brand-cream-bright truncate">
                      {logoFileMeta
                        ? logoFileMeta.name
                        : effectiveLogoPreview
                          ? 'Logo cargado correctamente'
                          : 'Arrastrá tu logo acá o hacé clic para elegir'}
                    </div>
                    <div className="text-[11px] font-mono text-brand-cream-muted">
                      {logoFileMeta
                        ? `${logoFileMeta.sizeKb} KB · Listo para subir`
                        : 'Recomendado: imagen cuadrada fondo transparente'}
                    </div>
                  </div>

                  {!isLocked && effectiveLogoPreview && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleClearLogo()
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-rose-400/40 bg-rose-950/50 hover:bg-rose-900/60 text-[10px] font-mono uppercase text-rose-200 transition-colors shrink-0"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Quitar</span>
                    </button>
                  )}
                </div>

                {logoError && (
                  <p className="text-[11px] font-mono text-rose-300 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                    {logoError}
                  </p>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-brand-cream-muted">
                    Nombre del equipo *
                  </span>
                  <div className="relative">
                    <input
                      name="nombre_equipo"
                      type="text"
                      required
                      disabled={isLocked}
                      value={nombreEquipo}
                      onChange={(e) => {
                        setNombreEquipo(e.target.value)
                        if (step1ErrorMsg) setStep1ErrorMsg(null)
                      }}
                      placeholder="Ej. Punilla Deers"
                      className={getInputClass(nombreValid, showStep1Errors)}
                    />
                    {nombreValid && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    )}
                  </div>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-brand-cream-muted">
                    Siglas (2 a {MAX_SIGLAS_LEN} letras) *
                  </span>
                  <div className="relative">
                    <input
                      name="siglas"
                      type="text"
                      required
                      minLength={2}
                      maxLength={MAX_SIGLAS_LEN}
                      disabled={isLocked}
                      value={siglasVal}
                      onChange={(e) => {
                        setSiglasVal(
                          e.target.value
                            .toUpperCase()
                            .replace(/[^A-Z0-9]/g, '')
                            .slice(0, MAX_SIGLAS_LEN)
                        )
                        if (step1ErrorMsg) setStep1ErrorMsg(null)
                      }}
                      placeholder="Ej. PDE"
                      className={getInputClass(
                        siglasValid,
                        showStep1Errors,
                        'font-mono uppercase tracking-widest'
                      )}
                    />
                    {siglasValid && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    )}
                  </div>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-brand-cream-muted">
                    País y provincia *
                  </span>
                  <div className="relative">
                    <input
                      name="pais_provincia"
                      type="text"
                      list="provincias-list"
                      required
                      disabled={isLocked}
                      value={paisProvincia}
                      onChange={(e) => {
                        setPaisProvincia(e.target.value)
                        if (step1ErrorMsg) setStep1ErrorMsg(null)
                      }}
                      placeholder="Ej. Argentina - Córdoba"
                      className={getInputClass(regionValid, showStep1Errors)}
                    />
                    {regionValid && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    )}
                  </div>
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
                  <div className="relative">
                    <input
                      name="capitan_nombre"
                      type="text"
                      required
                      disabled={isLocked}
                      value={capitanNombre}
                      onChange={(e) => {
                        setCapitanNombre(e.target.value)
                        if (step1ErrorMsg) setStep1ErrorMsg(null)
                      }}
                      placeholder="Ej. Juan Pérez"
                      className={getInputClass(capitanValid, showStep1Errors)}
                    />
                    {capitanValid && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    )}
                  </div>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-brand-cream-muted">
                    Usuario de Discord *
                  </span>
                  <div className="relative">
                    <input
                      name="contacto_discord"
                      type="text"
                      required
                      disabled={isLocked}
                      value={discord}
                      onChange={(e) => {
                        setDiscord(e.target.value)
                        if (step1ErrorMsg) setStep1ErrorMsg(null)
                      }}
                      placeholder="Ej. @tuusuario"
                      className={getInputClass(discordValid, showStep1Errors)}
                    />
                    {discordValid && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    )}
                  </div>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-brand-cream-muted">
                    WhatsApp / IG / Teléfono *
                  </span>
                  <div className="relative">
                    <input
                      name="contacto_adicional"
                      type="text"
                      required
                      disabled={isLocked}
                      value={contactoExtra}
                      onChange={(e) => {
                        setContactoExtra(e.target.value)
                        if (step1ErrorMsg) setStep1ErrorMsg(null)
                      }}
                      placeholder="Ej. +54 9 351 123-4567"
                      className={getInputClass(contactoValid, showStep1Errors)}
                    />
                    {contactoValid && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    )}
                  </div>
                </label>
              </div>

              <div className="pt-3 border-t border-white/10 flex justify-end">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="group pde-shimmer-card bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt font-black uppercase tracking-[0.18em] text-xs px-7 py-3.5 clip-slash-sm inline-flex items-center gap-2 shadow-lg transition-all"
                >
                  <span>Siguiente: Roster</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>

            {/* ===================== PASO 2: TITULARES (5) Y SUPLENTES (2) ===================== */}
            <div className={currentStep === 2 ? 'space-y-5 animate-slash-in' : 'hidden'}>
              <div className="flex flex-wrap items-end justify-between gap-2 border-b border-white/10 pb-3">
                <div className="space-y-1">
                  <h2 className="font-display text-2xl sm:text-3xl uppercase text-brand-cream-bright leading-none flex items-center gap-2">
                    <Users className="w-5 h-5 text-brand-cream" />
                    <span>[02] Titulares (5) y Suplentes (2)</span>
                  </h2>
                  <p className="text-xs text-brand-cream-muted">
                    Escribí Nick y #TAG para detectar el ELO automáticamente vía Riot API.
                  </p>
                </div>

                <span
                  className={`px-2.5 py-1 rounded border text-[10px] font-mono font-bold uppercase ${
                    step2Done
                      ? 'bg-emerald-950/70 border-emerald-400/50 text-emerald-200'
                      : 'bg-black/45 border-white/15 text-brand-cream-muted'
                  }`}
                >
                  {validStartersCount}/5 Titulares · {validSubsCount} Sup.
                </span>
              </div>

              {step2ErrorMsg && (
                <div className="p-3 rounded bg-rose-950/65 border border-rose-500/55 text-xs text-rose-100 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{step2ErrorMsg}</span>
                </div>
              )}

              {/* 5 Titulares obligatorios */}
              <div className="space-y-2.5">
                <div className="text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-brand-cream">
                  Titulares obligatorios (5)
                </div>

                {DEFAULT_STARTER_ROLES.map((defaultRol, idx) => {
                  const num = idx + 1
                  const prev = titulares[idx]
                  const split = splitStoredRiotId(prev?.nombre_invocador ?? '')
                  const snap = starterStates[idx]
                  const isDup = Boolean(
                    snap?.valid && snap.normalized && duplicateNormalized.has(snap.normalized)
                  )
                  return (
                    <RiotPlayerRow
                      key={num}
                      prefix={`titular_${num}`}
                      placeholder={
                        num === 1 ? 'Capitán — Nick LoL' : `Titular #${num} — Nick LoL`
                      }
                      required
                      disabled={isLocked}
                      defaultRol={prev?.rol_juego ?? defaultRol}
                      defaultGameName={split.gameName}
                      defaultTag={split.tag}
                      defaultRango={prev?.rango_actual ?? 'Unranked'}
                      isDuplicate={isDup}
                      showValidationError={showStep2Errors}
                      onPlayerChange={starterHandlers[idx]}
                    />
                  )
                })}
              </div>

              {/* 2 Suplentes opcionales */}
              <div className="space-y-2.5 pt-2 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-brand-cream-muted">
                    Suplentes opcionales (hasta 2)
                  </span>
                  <span className="text-[10px] font-mono text-brand-cream-muted/70">
                    Dejar vacío si no aplica
                  </span>
                </div>

                {[1, 2].map((num, idx) => {
                  const prev = suplentes[idx]
                  const split = splitStoredRiotId(prev?.nombre_invocador ?? '')
                  const snap = subStates[idx]
                  const isDup = Boolean(
                    snap?.valid && snap.normalized && duplicateNormalized.has(snap.normalized)
                  )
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
                      isDuplicate={isDup}
                      showValidationError={showStep2Errors}
                      onPlayerChange={subHandlers[idx]}
                    />
                  )
                })}
              </div>

              <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded border border-white/15 bg-black/45 hover:bg-white/10 text-xs font-mono font-bold uppercase tracking-wider text-brand-cream transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Paso anterior</span>
                </button>

                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className="group pde-shimmer-card bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt font-black uppercase tracking-[0.18em] text-xs px-7 py-3.5 clip-slash-sm inline-flex items-center gap-2 shadow-lg transition-all"
                >
                  <span>
                    {precioInscripcion > 0
                      ? 'Siguiente: Valor y Pago QR'
                      : 'Siguiente: Resumen y Envío'}
                  </span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>

            {/* ===================== PASO 3: VALOR DE INSCRIPCIÓN Y PAGO QR ===================== */}
            <div className={currentStep === 3 ? 'space-y-5 animate-slash-in' : 'hidden'}>
              <div className="space-y-1 border-b border-white/10 pb-3">
                <h2 className="font-display text-2xl sm:text-3xl uppercase text-brand-cream-bright leading-none flex items-center gap-2">
                  <QrCode className="w-5 h-5 text-brand-cream" />
                  <span>[03] Valor de inscripción y pago QR</span>
                </h2>
                <p className="text-xs text-brand-cream-muted">
                  Revisá el resumen final de tu equipo antes de confirmar tu inscripción.
                </p>
              </div>

              {/* Resumen táctico previo al pago */}
              <div className="rounded-xl bg-black/45 border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-lg border border-brand-cream/30 bg-black/60 overflow-hidden flex items-center justify-center shrink-0">
                    {effectiveLogoPreview ? (
                      <img
                        src={effectiveLogoPreview}
                        alt={nombreEquipo || 'Logo'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="font-display text-lg text-brand-cream/75">
                        {siglasVal || 'PDE'}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-xl uppercase text-brand-cream-bright truncate">
                        {nombreEquipo || 'Equipo'}
                      </span>
                      <span className="px-1.5 py-0.5 text-[10px] font-mono bg-brand-surface-alt border border-brand-cream/25 text-brand-cream rounded shrink-0">
                        {siglasVal || 'PDE'}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-brand-cream-muted truncate">
                      Cap: {capitanNombre || '-'} · {validStartersCount} titulares
                      {validSubsCount > 0 ? ` + ${validSubsCount} suplentes` : ''}
                    </div>
                  </div>
                </div>

                <div className="sm:text-right shrink-0">
                  <div className="text-[9px] font-mono uppercase tracking-[0.22em] text-brand-cream-muted">
                    VALOR POR EQUIPO
                  </div>
                  <div className="font-display text-3xl text-brand-cream-bright leading-none mt-0.5">
                    {precioInscripcion > 0 ? formatARS(precioInscripcion) : 'SIN CARGO'}
                  </div>
                </div>
              </div>

              {/* Panel QR / Pago Aprobado / Aprobación Final del Admin */}
              {showQrPanel && existing && (
                <MercadoPagoQrPanel
                  inscripcionId={existing.id}
                  nombreEquipo={existing.nombre_equipo}
                  siglas={existing.siglas}
                  montoARS={Number(existing.monto_pago ?? precioInscripcion)}
                  qrData={existing.mp_qr_data}
                  initPoint={existing.mp_init_point}
                  estado={existing.estado}
                  pagadoAt={existing.pagado_at}
                  mpPaymentId={existing.mp_payment_id}
                  isLocalDemo={isLocalDemo}
                />
              )}

              {/* Nota aclaratoria sobre la regla de decisión final del Admin */}
              {!isLocked && (
                <div className="p-3.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs text-brand-cream-muted leading-relaxed">
                  {precioInscripcion > 0 ? (
                    <>
                      {mpConfigured
                        ? 'Al confirmar se genera tu código QR oficial de Mercado Pago. '
                        : isLocalDemo
                          ? 'Modo de prueba local activo: se genera un QR de demostración para probar el flujo completo de pago. '
                          : 'Las credenciales de Mercado Pago se activarán próximamente. '}
                      Una vez acreditado el pago, verás el estado{' '}
                      <strong className="text-emerald-300">
                        &ldquo;Pago aprobado · En espera de aprobación del Admin&rdquo;
                      </strong>
                      .
                    </>
                  ) : (
                    'Tu inscripción quedará en estado pendiente hasta que un administrador la revise y apruebe tu cupo.'
                  )}
                </div>
              )}

              {!isLocked && (
                <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded border border-white/15 bg-black/45 hover:bg-white/10 text-xs font-mono font-bold uppercase tracking-wider text-brand-cream transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Editar roster</span>
                  </button>

                  <button
                    type="submit"
                    disabled={isPending}
                    className="group pde-shimmer-card bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt font-black uppercase tracking-[0.2em] text-xs px-7 py-3.5 clip-slash-sm inline-flex items-center justify-center gap-2 shadow-[0_0_28px_rgba(245,240,235,0.3)] hover:-translate-y-0.5 transition-all disabled:opacity-60"
                  >
                    <Zap className="w-4 h-4" />
                    <span>
                      {isPending
                        ? 'PROCESANDO...'
                        : hasPaid
                          ? 'GUARDAR CAMBIOS'
                          : existing
                            ? precioInscripcion > 0 && (mpConfigured || isLocalDemo)
                              ? 'ACTUALIZAR DATOS Y QR'
                              : 'ACTUALIZAR INSCRIPCIÓN'
                            : precioInscripcion > 0 && (mpConfigured || isLocalDemo)
                              ? 'LOCK IN // GENERAR QR DE PAGO'
                              : 'LOCK IN // ENVIAR INSCRIPCIÓN'}
                    </span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              )}
            </div>
          </form>
        </div>
      </section>
    </div>
  )
}
