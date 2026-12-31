'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  Activity,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Edit,
  GitFork,
  LayoutDashboard,
  Plus,
  Radio,
  Search,
  Shield,
  Trash2,
  Trophy,
  UserCheck,
  Users,
  Video,
} from 'lucide-react'
import type {
  Equipo,
  JugadorConEquipo,
  PartidaConEquipos,
  Torneo,
  TorneoConConteo,
} from '@/types/database'
import {
  formatARS,
  MAX_EQUIPOS_TORNEO,
  type InscripcionEstado,
} from '@/lib/inscripciones-constants'
import { formatFechaCortaAR, formatHoraAR } from '@/lib/format'
import { activateTorneoAction, deleteTorneoAction } from '@/actions/torneos'
import { deleteEquipoAction } from '@/actions/equipos'
import { deleteJugadorAction } from '@/actions/jugadores'
import { deletePartidaAction, updatePosicionBracketAction } from '@/actions/partidas'
import { InscripcionAdminActions } from '@/components/admin/InscripcionAdminActions'
import { ClipAdminActions } from '@/components/admin/ClipAdminActions'
import type { ClipDbRow } from '@/actions/clips'
import {
  ADMIN_ALERT_ERROR,
  ADMIN_ALERT_SUCCESS,
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_HUD,
  ADMIN_CARD_SM_HUD,
  ADMIN_INPUT_HUD,
  ADMIN_SELECT_HUD,
} from '@/components/admin/admin-styles'

export type AdminTab =
  | 'resumen'
  | 'inscripciones'
  | 'partidas'
  | 'torneos'
  | 'equipos'
  | 'jugadores'
  | 'clips'

export interface AdminInscripcionItem {
  id: string
  nombre_equipo: string
  siglas: string
  logo_url: string | null
  pais_provincia: string | null
  capitan_nombre: string | null
  contacto_discord: string | null
  contacto_adicional: string | null
  monto_pago: number | null
  mp_payment_id: string | null
  pagado_at: string | null
  estado: InscripcionEstado
  notas_admin: string | null
  created_at: string
  inscripcion_jugadores: Array<{
    id: string
    nombre_invocador: string
    rol_juego: string
    tipo_rol: 'TITULAR' | 'SUPLENTE'
    rango_actual: string | null
    orden: number
  }>
}

interface AdminCommandCenterProps {
  initialTab: AdminTab
  initialTorneoFilter: string
  initialFaseFilter: string
  successMessage?: string
  errorMessage?: string
  torneoActivo: Torneo | null
  torneos: TorneoConConteo[]
  inscripciones: AdminInscripcionItem[]
  partidas: PartidaConEquipos[]
  equipos: Equipo[]
  jugadores: JugadorConEquipo[]
  clips: ClipDbRow[]
  counts: {
    torneos: number
    equipos: number
    jugadores: number
    partidas: number
    partidasPendientes: number
  }
  integrations: {
    localDb: boolean
    riotReady: boolean
    mpReady: boolean
  }
}

const VALID_TABS: AdminTab[] = [
  'resumen',
  'inscripciones',
  'partidas',
  'torneos',
  'equipos',
  'jugadores',
  'clips',
]

function normalizeTab(raw: string | null | undefined, fallback: AdminTab): AdminTab {
  if (raw && VALID_TABS.includes(raw as AdminTab)) {
    return raw as AdminTab
  }
  return fallback
}

function isPaid(insc: AdminInscripcionItem): boolean {
  return Boolean(insc.pagado_at || insc.mp_payment_id)
}

function getInscripcionPriority(insc: AdminInscripcionItem): number {
  if (insc.estado === 'PENDIENTE' && isPaid(insc)) return 0
  if (insc.estado === 'PENDIENTE') return 1
  if (insc.estado === 'PENDIENTE_PAGO') return 2
  if (insc.estado === 'APROBADO') return 3
  return 4
}

export function AdminCommandCenter({
  initialTab,
  initialTorneoFilter,
  initialFaseFilter,
  successMessage,
  errorMessage,
  torneoActivo,
  torneos,
  inscripciones,
  partidas,
  equipos,
  jugadores,
  clips,
  counts,
  integrations,
}: AdminCommandCenterProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const tabFromUrl = normalizeTab(searchParams.get('tab'), initialTab)

  const [activeTab, setActiveTab] = useState<AdminTab>(tabFromUrl)

  // Sincronizar si el usuario hace clic en la sidebar (?tab=...)
  useEffect(() => {
    setActiveTab(tabFromUrl)
  }, [tabFromUrl])

  const handleTabChange = (tab: AdminTab) => {
    setActiveTab(tab)
    const params = new URLSearchParams()
    if (tab !== 'resumen') params.set('tab', tab)
    const qs = params.toString()
    router.replace(qs ? `/admin?${qs}` : '/admin', { scroll: false })
  }

  // Filtros en vivo
  const [inscFilter, setInscFilter] = useState<
    'todas' | 'pago_aprobado' | 'pendiente_pago' | 'sin_pago' | 'aprobado' | 'rechazado'
  >('todas')
  const [inscQuery, setInscQuery] = useState('')

  const [partidaTorneo, setPartidaTorneo] = useState(
    initialTorneoFilter || torneoActivo?.id || 'todos'
  )
  const [partidaFase, setPartidaFase] = useState(initialFaseFilter || 'todas')
  const [partidaEstado, setPartidaEstado] = useState('todos')

  const [equipoQuery, setEquipoQuery] = useState('')
  const [jugadorQuery, setJugadorQuery] = useState('')
  const [jugadorRolFilter, setJugadorRolFilter] = useState('todos')

  // Métricas derivadas de inscripciones y partidas
  const sortedInscripciones = useMemo(
    () =>
      [...inscripciones].sort(
        (a, b) =>
          getInscripcionPriority(a) - getInscripcionPriority(b) ||
          b.created_at.localeCompare(a.created_at)
      ),
    [inscripciones]
  )

  const paidWaitingCount = useMemo(
    () => inscripciones.filter((i) => i.estado === 'PENDIENTE' && isPaid(i)).length,
    [inscripciones]
  )
  const pendingDecisionCount = useMemo(
    () => inscripciones.filter((i) => i.estado === 'PENDIENTE').length,
    [inscripciones]
  )
  const waitingPaymentCount = useMemo(
    () => inscripciones.filter((i) => i.estado === 'PENDIENTE_PAGO').length,
    [inscripciones]
  )
  const approvedInscCount = useMemo(
    () => inscripciones.filter((i) => i.estado === 'APROBADO').length,
    [inscripciones]
  )
  const activeTorneoEquipoCount =
    torneos.find((t) => t.id === torneoActivo?.id)?.equipo_count ?? 0
  const cuposConfirmados = Math.max(approvedInscCount, activeTorneoEquipoCount)
  const cuposPct = Math.min(100, Math.round((cuposConfirmados / MAX_EQUIPOS_TORNEO) * 100))

  const livePartidas = useMemo(
    () => partidas.filter((p) => p.estado === 'EN_VIVO'),
    [partidas]
  )
  const rosterCountByTeam = useMemo(() => {
    const map = new Map<string, number>()
    for (const j of jugadores) {
      if (!j.equipo_id) continue
      map.set(j.equipo_id, (map.get(j.equipo_id) ?? 0) + 1)
    }
    return map
  }, [jugadores])
  const freeAgentsCount = useMemo(
    () => jugadores.filter((j) => !j.equipo_id).length,
    [jugadores]
  )

  // Listas filtradas
  const filteredInscripciones = useMemo(() => {
    const q = inscQuery.trim().toLowerCase()
    return sortedInscripciones.filter((i) => {
      if (inscFilter === 'pago_aprobado' && !(i.estado === 'PENDIENTE' && isPaid(i))) return false
      if (inscFilter === 'pendiente_pago' && i.estado !== 'PENDIENTE_PAGO') return false
      if (inscFilter === 'sin_pago' && !(i.estado === 'PENDIENTE' && !isPaid(i))) return false
      if (inscFilter === 'aprobado' && i.estado !== 'APROBADO') return false
      if (inscFilter === 'rechazado' && i.estado !== 'RECHAZADO') return false

      if (!q) return true
      const haystack = [
        i.nombre_equipo,
        i.siglas,
        i.capitan_nombre ?? '',
        i.contacto_discord ?? '',
        i.pais_provincia ?? '',
        ...i.inscripcion_jugadores.map((j) => j.nombre_invocador),
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [sortedInscripciones, inscFilter, inscQuery])

  const filteredPartidas = useMemo(
    () =>
      partidas.filter((p) => {
        if (partidaTorneo !== 'todos' && p.torneo_id !== partidaTorneo) return false
        if (partidaFase !== 'todas' && p.fase_torneo !== partidaFase) return false
        if (partidaEstado !== 'todos' && p.estado !== partidaEstado) return false
        return true
      }),
    [partidas, partidaTorneo, partidaFase, partidaEstado]
  )

  const agendaResumen = useMemo(() => {
    const activeOnes = partidas.filter(
      (p) => !torneoActivo || p.torneo_id === torneoActivo.id
    )
    return [...activeOnes]
      .sort((a, b) => {
        const rank = (s: string) => (s === 'EN_VIVO' ? 0 : s === 'PROGRAMADO' ? 1 : 2)
        const cmp = rank(a.estado) - rank(b.estado)
        if (cmp !== 0) return cmp
        return a.fecha_partida.localeCompare(b.fecha_partida)
      })
      .slice(0, 5)
  }, [partidas, torneoActivo])

  const filteredEquipos = useMemo(() => {
    const q = equipoQuery.trim().toLowerCase()
    if (!q) return equipos
    return equipos.filter(
      (e) =>
        e.nombre.toLowerCase().includes(q) ||
        e.siglas.toLowerCase().includes(q)
    )
  }, [equipos, equipoQuery])

  const filteredJugadores = useMemo(() => {
    const q = jugadorQuery.trim().toLowerCase()
    return jugadores.filter((j) => {
      if (jugadorRolFilter === 'agentes_libres' && j.equipo_id) return false
      if (
        jugadorRolFilter !== 'todos' &&
        jugadorRolFilter !== 'agentes_libres' &&
        j.rol_juego !== jugadorRolFilter
      ) {
        return false
      }
      if (!q) return true
      const hay = `${j.nombre_invocador} ${j.equipo?.nombre ?? ''} ${j.equipo?.siglas ?? ''} ${j.tipo_rol}`.toLowerCase()
      return hay.includes(q)
    })
  }, [jugadores, jugadorQuery, jugadorRolFilter])

  const priorityInscripciones = useMemo(
    () =>
      sortedInscripciones
        .filter((i) => i.estado === 'PENDIENTE' || i.estado === 'PENDIENTE_PAGO')
        .slice(0, 4),
    [sortedInscripciones]
  )

  const tabs: Array<{
    id: AdminTab
    code: string
    label: string
    icon: typeof LayoutDashboard
    badge?: number
    badgeTone?: 'emerald' | 'amber' | 'sky'
  }> = [
    { id: 'resumen', code: '01', label: 'Resumen', icon: LayoutDashboard },
    {
      id: 'inscripciones',
      code: '02',
      label: 'Inscripciones',
      icon: ClipboardList,
      badge: pendingDecisionCount > 0 ? pendingDecisionCount : waitingPaymentCount || undefined,
      badgeTone:
        paidWaitingCount > 0
          ? 'emerald'
          : pendingDecisionCount > 0
            ? 'amber'
            : waitingPaymentCount > 0
              ? 'sky'
              : undefined,
    },
    {
      id: 'partidas',
      code: '03',
      label: 'Partidas',
      icon: Calendar,
      badge: livePartidas.length > 0 ? livePartidas.length : undefined,
      badgeTone: 'emerald',
    },
    { id: 'torneos', code: '04', label: 'Torneos', icon: Trophy },
    { id: 'equipos', code: '05', label: 'Equipos', icon: Shield },
    { id: 'jugadores', code: '06', label: 'Jugadores', icon: UserCheck },
    {
      id: 'clips',
      code: '07',
      label: 'Clips',
      icon: Video,
      badge: clips.filter((c) => c.estado === 'PENDIENTE').length || undefined,
      badgeTone: 'amber',
    },
  ]

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* CABECERA DEL CENTRO OPERATIVO */}
      <header className={`${ADMIN_CARD_HUD} p-5 sm:p-6 space-y-5`}>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-brand-cream/65"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-brand-cream/65"
        />

        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-black/55 border border-brand-cream/30 clip-slash-sm text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-brand-cream-bright">
                <Radio className="w-3 h-3 text-red-400 animate-pulse" />
                <span>CONSOLA DE COMANDO // STAFF PDE</span>
              </span>

              <span
                className={`px-2 py-0.5 rounded border text-[9px] font-mono font-bold uppercase tracking-wider ${
                  integrations.localDb
                    ? 'bg-amber-950/60 border-amber-500/40 text-amber-200'
                    : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                }`}
              >
                {integrations.localDb ? 'DB LOCAL JSON' : 'SUPABASE LIVE'}
              </span>

              <span
                className={`px-2 py-0.5 rounded border text-[9px] font-mono font-bold uppercase tracking-wider ${
                  integrations.mpReady
                    ? 'bg-sky-950/60 border-sky-400/40 text-sky-200'
                    : 'bg-black/45 border-white/15 text-brand-cream-muted'
                }`}
              >
                MP: {integrations.mpReady ? 'ACTIVO' : 'DEMO/PEND.'}
              </span>

              <span
                className={`px-2 py-0.5 rounded border text-[9px] font-mono font-bold uppercase tracking-wider ${
                  integrations.riotReady
                    ? 'bg-emerald-950/60 border-emerald-400/40 text-emerald-200'
                    : 'bg-black/45 border-white/15 text-brand-cream-muted'
                }`}
              >
                RIOT API: {integrations.riotReady ? 'ACTIVA' : 'MANUAL'}
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="font-display text-3xl sm:text-4xl xl:text-5xl uppercase tracking-tight leading-none text-brand-cream-bright">
                Dashboard <span className="text-outline-cream">Unificado</span>
              </h1>
              {torneoActivo && (
                <span className="text-xs font-mono text-brand-cream-muted">
                  {'//'} {torneoActivo.nombre}
                  {Number(torneoActivo.precio_inscripcion ?? 0) > 0
                    ? ` · ${formatARS(Number(torneoActivo.precio_inscripcion))}`
                    : ' · Sin cargo'}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link href="/admin/partidas/crear" className={ADMIN_BTN_PRIMARY}>
              <Plus className="w-3.5 h-3.5" />
              <span>Partida</span>
            </Link>
            <Link href="/admin/equipos/crear" className={ADMIN_BTN_SECONDARY}>
              <Plus className="w-3.5 h-3.5" />
              <span>Equipo</span>
            </Link>
            <Link href="/admin/torneos/crear" className={ADMIN_BTN_SECONDARY}>
              <Plus className="w-3.5 h-3.5" />
              <span>Torneo</span>
            </Link>
          </div>
        </div>

        {/* Medidor de cupos del torneo activo */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-white/10">
          <div className="flex-1 space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.2em]">
              <span className="text-brand-cream-muted">
                CUPOS DEL TORNEO ACTIVO ·{' '}
                <strong className="text-brand-cream-bright">
                  {torneoActivo?.inscripciones_abiertas === false
                    ? 'INSCRIPCIONES CERRADAS'
                    : 'INSCRIPCIONES ABIERTAS'}
                </strong>
              </span>
              <span className="font-bold text-brand-cream-bright">
                {cuposConfirmados} / {MAX_EQUIPOS_TORNEO} ({cuposPct}%)
              </span>
            </div>
            <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#8f1418] via-red-500 to-brand-cream transition-all duration-300"
                style={{ width: `${Math.max(4, cuposPct)}%` }}
              />
            </div>
          </div>

          {torneoActivo && (
            <Link
              href={`/admin/torneos/${torneoActivo.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-brand-cream/25 bg-black/50 hover:bg-white/10 text-[10px] font-mono font-bold uppercase tracking-wider text-brand-cream shrink-0 transition-colors"
            >
              <GitFork className="w-3.5 h-3.5" />
              <span>Configurar Torneo / Bracket</span>
            </Link>
          )}
        </div>
      </header>

      {/* Alertas globales */}
      {successMessage && <div className={ADMIN_ALERT_SUCCESS}>{successMessage}</div>}
      {errorMessage && <div className={ADMIN_ALERT_ERROR}>{errorMessage}</div>}

      {/* 5 KPIs TÁCTICOS */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <button
          type="button"
          onClick={() => handleTabChange('inscripciones')}
          className={`${ADMIN_CARD_SM_HUD} p-4 text-left hover:border-emerald-400/50 transition-colors group`}
        >
          <div className="text-[9px] font-mono uppercase tracking-[0.22em] text-brand-cream-muted flex items-center justify-between">
            <span>Por Aprobar</span>
            <ClipboardList className="w-3.5 h-3.5 text-emerald-300" />
          </div>
          <div className="font-display text-3xl text-brand-cream-bright mt-1 leading-none">
            {pendingDecisionCount}
          </div>
          <div className="text-[10px] font-mono mt-1.5 text-emerald-300 truncate">
            {paidWaitingCount > 0
              ? `${paidWaitingCount} con pago aprobado`
              : `${waitingPaymentCount} esperando QR`}
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('torneos')}
          className={`${ADMIN_CARD_SM_HUD} p-4 text-left hover:border-brand-cream/45 transition-colors`}
        >
          <div className="text-[9px] font-mono uppercase tracking-[0.22em] text-brand-cream-muted flex items-center justify-between">
            <span>Cupos Activos</span>
            <Trophy className="w-3.5 h-3.5 text-brand-cream" />
          </div>
          <div className="font-display text-3xl text-brand-cream-bright mt-1 leading-none">
            {cuposConfirmados}
            <span className="text-lg text-brand-cream-muted">/{MAX_EQUIPOS_TORNEO}</span>
          </div>
          <div className="text-[10px] font-mono mt-1.5 text-brand-cream-muted">
            {counts.torneos} ediciones totales
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('partidas')}
          className={`${ADMIN_CARD_SM_HUD} p-4 text-left hover:border-brand-cream/45 transition-colors`}
        >
          <div className="text-[9px] font-mono uppercase tracking-[0.22em] text-brand-cream-muted flex items-center justify-between">
            <span>Partidas Pend.</span>
            <Activity
              className={`w-3.5 h-3.5 ${
                livePartidas.length > 0 ? 'text-red-400 animate-pulse' : 'text-brand-cream-muted'
              }`}
            />
          </div>
          <div className="font-display text-3xl text-brand-cream-bright mt-1 leading-none">
            {counts.partidasPendientes}
          </div>
          <div className="text-[10px] font-mono mt-1.5 text-brand-cream-muted">
            {livePartidas.length > 0 ? (
              <span className="text-red-300 font-bold">{livePartidas.length} EN VIVO ahora</span>
            ) : (
              `${counts.partidas} partidas totales`
            )}
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('equipos')}
          className={`${ADMIN_CARD_SM_HUD} p-4 text-left hover:border-brand-cream/45 transition-colors`}
        >
          <div className="text-[9px] font-mono uppercase tracking-[0.22em] text-brand-cream-muted flex items-center justify-between">
            <span>Escuadras</span>
            <Shield className="w-3.5 h-3.5 text-brand-cream-muted" />
          </div>
          <div className="font-display text-3xl text-brand-cream-bright mt-1 leading-none">
            {counts.equipos}
          </div>
          <div className="text-[10px] font-mono mt-1.5 text-brand-cream-muted">
            Equipos registrados
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('jugadores')}
          className={`${ADMIN_CARD_SM_HUD} p-4 text-left hover:border-brand-cream/45 transition-colors col-span-2 lg:col-span-1`}
        >
          <div className="text-[9px] font-mono uppercase tracking-[0.22em] text-brand-cream-muted flex items-center justify-between">
            <span>Invocadores</span>
            <Users className="w-3.5 h-3.5 text-brand-cream-muted" />
          </div>
          <div className="font-display text-3xl text-brand-cream-bright mt-1 leading-none">
            {counts.jugadores}
          </div>
          <div className="text-[10px] font-mono mt-1.5 text-brand-cream-muted">
            {freeAgentsCount} agentes libres
          </div>
        </button>
      </section>

      {/* BARRA DE PESTAÑAS OPERATIVAS */}
      <nav
        aria-label="Módulos del dashboard admin"
        className="p-1.5 bg-[#0e0607]/90 border border-white/10 clip-slash-sm flex gap-1.5 overflow-x-auto"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`px-3.5 py-2.5 clip-slash-sm text-[11px] font-mono font-bold uppercase tracking-wider whitespace-nowrap inline-flex items-center gap-2 transition-all ${
                active
                  ? 'bg-brand-cream text-brand-surface-alt shadow-lg'
                  : 'text-brand-cream-muted hover:text-brand-cream-bright hover:bg-white/[0.06]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="opacity-65 text-[9px]">{tab.code}</span>
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[9px] font-black leading-none ${
                    active
                      ? 'bg-brand-surface-alt text-brand-cream'
                      : tab.badgeTone === 'emerald'
                        ? 'bg-emerald-500/25 border border-emerald-400/50 text-emerald-200'
                        : tab.badgeTone === 'sky'
                          ? 'bg-sky-500/20 border border-sky-400/40 text-sky-200'
                          : 'bg-amber-500/20 border border-amber-400/40 text-amber-200'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* ===================== TAB 01: RESUMEN PANORÁMICO ===================== */}
      {activeTab === 'resumen' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-slash-in">
          {/* Bandeja Prioritaria de Inscripciones */}
          <section className={`${ADMIN_CARD_HUD} lg:col-span-7 p-5 space-y-4`}>
            <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div>
                <h2 className="font-display text-2xl uppercase text-brand-cream-bright leading-none">
                  Bandeja de Aprobación
                </h2>
                <p className="text-[11px] font-mono text-brand-cream-muted mt-1">
                  Prioriza equipos con pago acreditado esperando tu decisión final.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleTabChange('inscripciones')}
                className="text-[10px] font-mono font-bold uppercase tracking-wider text-brand-cream hover:text-brand-cream-bright underline underline-offset-4 shrink-0"
              >
                Ver todas ({inscripciones.length})
              </button>
            </div>

            {priorityInscripciones.length === 0 ? (
              <div className="p-8 rounded-lg border border-dashed border-white/15 text-center space-y-1">
                <CheckCircle2 className="w-7 h-7 text-emerald-400/80 mx-auto" />
                <p className="text-sm text-brand-cream-bright font-bold">
                  ¡Todo al día!
                </p>
                <p className="text-xs text-brand-cream-muted">
                  No hay inscripciones pendientes de revisión en este momento.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {priorityInscripciones.map((insc) => {
                  const paid = isPaid(insc)
                  return (
                    <div
                      key={insc.id}
                      className="p-4 rounded-lg bg-black/45 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {insc.logo_url ? (
                          <img
                            src={insc.logo_url}
                            alt={insc.nombre_equipo}
                            className="w-11 h-11 rounded-lg object-cover border border-brand-cream/30 bg-black/60 shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-lg border border-white/15 bg-black/60 flex items-center justify-center font-mono text-xs font-black text-brand-cream-muted shrink-0">
                            {insc.siglas}
                          </div>
                        )}
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-xl uppercase text-brand-cream-bright truncate leading-none">
                              {insc.nombre_equipo}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-mono uppercase border ${
                                insc.estado === 'PENDIENTE_PAGO'
                                  ? 'bg-sky-950/70 border-sky-400/40 text-sky-200'
                                  : paid
                                    ? 'bg-emerald-950/75 border-emerald-400/50 text-emerald-200'
                                    : 'bg-amber-950/70 border-amber-400/40 text-amber-200'
                              }`}
                            >
                              {insc.estado === 'PENDIENTE_PAGO'
                                ? 'Esperando QR'
                                : paid
                                  ? 'Pago aprobado'
                                  : 'Sin pago MP'}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono text-brand-cream-muted truncate">
                            Cap: {insc.capitan_nombre || '-'} · {insc.inscripcion_jugadores.length} jugadores
                          </div>
                        </div>
                      </div>

                      <InscripcionAdminActions
                        inscripcionId={insc.id}
                        estado={insc.estado}
                      />
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          {/* Agenda Próxima y En Vivo */}
          <section className={`${ADMIN_CARD_HUD} lg:col-span-5 p-5 space-y-4`}>
            <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div>
                <h2 className="font-display text-2xl uppercase text-brand-cream-bright leading-none">
                  Agenda & Vivo
                </h2>
                <p className="text-[11px] font-mono text-brand-cream-muted mt-1">
                  Acceso rápido a planillas 5v5 y edición de cruces.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleTabChange('partidas')}
                className="text-[10px] font-mono font-bold uppercase tracking-wider text-brand-cream hover:text-brand-cream-bright underline underline-offset-4 shrink-0"
              >
                Ver todas
              </button>
            </div>

            {agendaResumen.length === 0 ? (
              <div className="p-8 rounded-lg border border-dashed border-white/15 text-center text-xs text-brand-cream-muted">
                No hay partidas programadas para el torneo activo.
              </div>
            ) : (
              <div className="space-y-2.5">
                {agendaResumen.map((p) => (
                  <div
                    key={p.id}
                    className={`p-3 rounded-lg border flex items-center justify-between gap-3 ${
                      p.estado === 'EN_VIVO'
                        ? 'bg-red-950/35 border-red-400/50'
                        : 'bg-black/45 border-white/10'
                    }`}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 text-[10px] font-mono uppercase">
                        {p.estado === 'EN_VIVO' ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-red-600 text-white font-black animate-pulse">
                            EN VIVO
                          </span>
                        ) : p.estado === 'FINALIZADO' ? (
                          <span className="text-emerald-300 font-bold">FINAL</span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-brand-cream-muted">
                            <Clock className="w-3 h-3" />
                            {formatFechaCortaAR(p.fecha_partida)} {formatHoraAR(p.fecha_partida)} hs
                          </span>
                        )}
                        <span className="text-brand-cream-muted/70">· {p.fase_torneo}</span>
                      </div>
                      <div className="text-xs font-bold text-brand-cream-bright truncate">
                        {p.equipo_azul?.siglas || 'TBD'} vs {p.equipo_rojo?.siglas || 'TBD'}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <Link
                        href={`/admin/partidas/${p.id}/cargar`}
                        className="px-2.5 py-1.5 rounded bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt text-[10px] font-mono font-black uppercase"
                      >
                        Planilla
                      </Link>
                      <Link
                        href={`/admin/partidas/${p.id}/editar`}
                        className="p-1.5 rounded bg-black/50 hover:bg-white/10 border border-white/15 text-brand-cream"
                        title="Editar"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ===================== TAB 02: INSCRIPCIONES ===================== */}
      {activeTab === 'inscripciones' && (
        <section className="space-y-4 animate-slash-in">
          <div className={`${ADMIN_CARD_SM_HUD} p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3`}>
            <div className="flex flex-wrap gap-1.5">
              {[
                { key: 'todas', label: `Todas (${inscripciones.length})` },
                { key: 'pago_aprobado', label: `Pago Aprobado (${paidWaitingCount})` },
                { key: 'pendiente_pago', label: `Pend. Pago (${waitingPaymentCount})` },
                {
                  key: 'sin_pago',
                  label: `Sin Pago MP (${Math.max(0, pendingDecisionCount - paidWaitingCount)})`,
                },
                { key: 'aprobado', label: `Aprobadas (${approvedInscCount})` },
                {
                  key: 'rechazado',
                  label: `Rechazadas (${inscripciones.filter((i) => i.estado === 'RECHAZADO').length})`,
                },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setInscFilter(opt.key as typeof inscFilter)}
                  className={`px-2.5 py-1.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider border transition-colors ${
                    inscFilter === opt.key
                      ? 'bg-brand-cream text-brand-surface-alt border-brand-cream'
                      : 'bg-black/45 text-brand-cream-muted border-white/10 hover:text-brand-cream-bright'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-3.5 h-3.5 text-brand-cream-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={inscQuery}
                onChange={(e) => setInscQuery(e.target.value)}
                placeholder="Buscar equipo, capitán o jugador..."
                className={`${ADMIN_INPUT_HUD} pl-9 py-2 text-xs`}
              />
            </div>
          </div>

          {filteredInscripciones.length === 0 ? (
            <div className={`${ADMIN_CARD_SM_HUD} p-10 text-center text-sm text-brand-cream-muted`}>
              No hay inscripciones que coincidan con el filtro seleccionado.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredInscripciones.map((insc) => {
                const jugadoresInsc = [...(insc.inscripcion_jugadores ?? [])].sort(
                  (a, b) => a.orden - b.orden
                )
                const titulares = jugadoresInsc.filter((j) => j.tipo_rol === 'TITULAR')
                const suplentes = jugadoresInsc.filter((j) => j.tipo_rol === 'SUPLENTE')
                const paid = isPaid(insc)

                return (
                  <article key={insc.id} className={`${ADMIN_CARD_HUD} p-5 space-y-4`}>
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex items-start gap-4 min-w-0">
                        {insc.logo_url ? (
                          <img
                            src={insc.logo_url}
                            alt={`Logo ${insc.nombre_equipo}`}
                            className="w-14 h-14 rounded-lg object-cover border border-brand-cream/30 bg-black/60 shrink-0"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-lg border border-white/15 bg-black/60 flex items-center justify-center font-mono text-xs font-black text-brand-cream-muted shrink-0">
                            {insc.siglas}
                          </div>
                        )}

                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-2xl uppercase text-brand-cream-bright leading-none">
                              {insc.nombre_equipo}
                            </span>
                            <span className="px-2 py-0.5 text-[10px] font-mono bg-black/60 border border-white/15 text-brand-cream rounded">
                              {insc.siglas}
                            </span>
                            <span
                              className={`px-2 py-0.5 text-[10px] font-mono uppercase rounded border ${
                                insc.estado === 'APROBADO'
                                  ? 'bg-emerald-950/75 text-emerald-300 border-emerald-500/45'
                                  : insc.estado === 'RECHAZADO'
                                    ? 'bg-rose-950/75 text-rose-300 border-rose-500/45'
                                    : insc.estado === 'PENDIENTE_PAGO'
                                      ? 'bg-sky-950/75 text-sky-300 border-sky-500/45'
                                      : paid
                                        ? 'bg-emerald-950/75 text-emerald-200 border-emerald-400/55'
                                        : 'bg-amber-950/75 text-amber-300 border-amber-500/45'
                              }`}
                            >
                              {insc.estado === 'PENDIENTE_PAGO'
                                ? 'PEND. PAGO'
                                : insc.estado === 'PENDIENTE' && paid
                                  ? 'PAGO APROBADO · ESPERANDO DECISIÓN ADMIN'
                                  : insc.estado === 'PENDIENTE'
                                    ? 'PENDIENTE (SIN PAGO MP)'
                                    : insc.estado}
                            </span>
                            {insc.mp_payment_id && (
                              <span className="px-2 py-0.5 text-[10px] font-mono bg-emerald-950/55 border border-emerald-500/35 text-emerald-200 rounded">
                                MP #{insc.mp_payment_id}
                                {insc.monto_pago ? ` · ${formatARS(Number(insc.monto_pago))}` : ''}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-mono text-brand-cream-muted">
                            {insc.pais_provincia && <span>{insc.pais_provincia}</span>}
                            {insc.capitan_nombre && <span>Cap: {insc.capitan_nombre}</span>}
                            {insc.contacto_discord && <span>Discord: {insc.contacto_discord}</span>}
                            {insc.contacto_adicional && <span>Contacto: {insc.contacto_adicional}</span>}
                          </div>

                          {insc.notas_admin && (
                            <p className="text-xs font-mono text-rose-300">
                              Nota admin: {insc.notas_admin}
                            </p>
                          )}
                        </div>
                      </div>

                      <InscripcionAdminActions
                        inscripcionId={insc.id}
                        estado={insc.estado}
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-white/10 text-xs">
                      <div className="p-3 rounded-lg bg-black/40 border border-white/5 space-y-2">
                        <div className="font-mono uppercase text-[10px] tracking-wider text-brand-cream-muted">
                          Titulares ({titulares.length})
                        </div>
                        <ul className="space-y-1">
                          {titulares.map((j) => (
                            <li key={j.id} className="flex items-center justify-between gap-2 text-brand-cream">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="w-16 font-mono text-[10px] text-brand-cream-muted shrink-0">
                                  {j.rol_juego}
                                </span>
                                <span className="truncate">{j.nombre_invocador}</span>
                              </div>
                              {j.rango_actual && (
                                <span className="text-[10px] font-mono text-brand-cream-muted shrink-0">
                                  {j.rango_actual}
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-3 rounded-lg bg-black/40 border border-white/5 space-y-2">
                        <div className="font-mono uppercase text-[10px] tracking-wider text-brand-cream-muted">
                          Suplentes ({suplentes.length})
                        </div>
                        {suplentes.length === 0 ? (
                          <p className="text-brand-cream-muted/70 italic">Sin suplentes</p>
                        ) : (
                          <ul className="space-y-1">
                            {suplentes.map((j) => (
                              <li key={j.id} className="flex items-center justify-between gap-2 text-brand-cream">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="w-16 font-mono text-[10px] text-brand-cream-muted shrink-0">
                                    {j.rol_juego}
                                  </span>
                                  <span className="truncate">{j.nombre_invocador}</span>
                                </div>
                                {j.rango_actual && (
                                  <span className="text-[10px] font-mono text-brand-cream-muted shrink-0">
                                    {j.rango_actual}
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      )}

      {/* ===================== TAB 03: PARTIDAS ===================== */}
      {activeTab === 'partidas' && (
        <section className="space-y-4 animate-slash-in">
          <div className={`${ADMIN_CARD_SM_HUD} p-4 flex flex-wrap items-end justify-between gap-3`}>
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label className="block text-[9px] font-mono uppercase tracking-[0.2em] text-brand-cream-muted mb-1">
                  Torneo
                </label>
                <select
                  value={partidaTorneo}
                  onChange={(e) => setPartidaTorneo(e.target.value)}
                  className={`${ADMIN_SELECT_HUD} w-auto min-w-[210px] py-2`}
                >
                  <option value="todos">Todos los torneos</option>
                  {torneos.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nombre} {t.activo ? '(Activo)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-mono uppercase tracking-[0.2em] text-brand-cream-muted mb-1">
                  Fase
                </label>
                <select
                  value={partidaFase}
                  onChange={(e) => setPartidaFase(e.target.value)}
                  className={`${ADMIN_SELECT_HUD} w-auto py-2`}
                >
                  <option value="todas">Todas</option>
                  <option value="Octavos">Octavos</option>
                  <option value="Cuartos">Cuartos</option>
                  <option value="Semifinal">Semifinal</option>
                  <option value="Final">Final</option>
                  <option value="Dieciseisavos">Dieciseisavos</option>
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-mono uppercase tracking-[0.2em] text-brand-cream-muted mb-1">
                  Estado
                </label>
                <select
                  value={partidaEstado}
                  onChange={(e) => setPartidaEstado(e.target.value)}
                  className={`${ADMIN_SELECT_HUD} w-auto py-2`}
                >
                  <option value="todos">Todos</option>
                  <option value="EN_VIVO">En Vivo</option>
                  <option value="PROGRAMADO">Programado</option>
                  <option value="FINALIZADO">Finalizado</option>
                </select>
              </div>
            </div>

            <Link href="/admin/partidas/crear" className={ADMIN_BTN_PRIMARY}>
              <Plus className="w-3.5 h-3.5" />
              <span>Programar Partida</span>
            </Link>
          </div>

          <div className={`${ADMIN_CARD_HUD} overflow-x-auto`}>
            <table className="w-full text-left text-sm">
              <thead className="bg-black/60 text-[10px] font-mono uppercase tracking-[0.2em] text-brand-cream-muted border-b border-white/10">
                <tr>
                  <th className="p-4">Fecha (AR)</th>
                  <th className="p-4">Enfrentamiento</th>
                  <th className="p-4">Fase</th>
                  <th className="p-4">Pos. Llave</th>
                  <th className="p-4">Estado</th>
                  <th className="p-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filteredPartidas.map((p) => (
                  <tr key={p.id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="p-4 whitespace-nowrap text-xs font-mono">
                      <div className="font-bold text-brand-cream-bright">
                        {formatFechaCortaAR(p.fecha_partida)}
                      </div>
                      <div className="text-brand-cream-muted">
                        {formatHoraAR(p.fecha_partida)} hs
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 font-bold text-brand-cream-bright">
                        {p.equipo_azul?.logo_url && (
                          <img
                            src={p.equipo_azul.logo_url}
                            alt={p.equipo_azul.siglas}
                            className="w-5 h-5 object-contain shrink-0"
                          />
                        )}
                        <span>{p.equipo_azul?.nombre || 'Por definir'}</span>
                        <span className="text-brand-cream-muted font-mono text-[10px] px-1">
                          VS
                        </span>
                        <span>{p.equipo_rojo?.nombre || 'Por definir'}</span>
                        {p.equipo_rojo?.logo_url && (
                          <img
                            src={p.equipo_rojo.logo_url}
                            alt={p.equipo_rojo.siglas}
                            className="w-5 h-5 object-contain shrink-0"
                          />
                        )}
                      </div>
                      <div className="text-[10px] font-mono text-brand-cream-muted mt-0.5">
                        {p.torneo?.nombre}
                      </div>
                    </td>
                    <td className="p-4 text-xs font-mono font-bold uppercase text-brand-cream">
                      {p.fase_torneo}
                    </td>
                    <td className="p-4">
                      <form
                        action={updatePosicionBracketAction.bind(null, p.id)}
                        className="inline-flex items-center gap-1"
                      >
                        <input type="hidden" name="torneo_actual" value={partidaTorneo} />
                        <input type="hidden" name="fase_actual" value={partidaFase} />
                        <input
                          type="number"
                          name="posicion_bracket"
                          defaultValue={p.posicion_bracket ?? ''}
                          min={1}
                          max={16}
                          className="w-14 bg-black/55 border border-white/15 rounded px-2 py-1 text-xs font-mono text-center text-brand-cream"
                        />
                        <button
                          type="submit"
                          className="text-[10px] font-mono font-black px-2 py-1 rounded bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt"
                        >
                          OK
                        </button>
                      </form>
                    </td>
                    <td className="p-4">
                      <span
                        className={`text-[10px] font-mono font-bold uppercase px-2.5 py-1 rounded border ${
                          p.estado === 'EN_VIVO'
                            ? 'bg-red-600/90 border-red-400 text-white animate-pulse'
                            : p.estado === 'FINALIZADO'
                              ? 'bg-emerald-950/75 text-emerald-200 border-emerald-500/45'
                              : 'bg-black/55 text-brand-cream-muted border-white/15'
                        }`}
                      >
                        {p.estado}
                      </span>
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/admin/partidas/${p.id}/cargar`}
                          className="px-2.5 py-1.5 rounded bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt text-[10px] font-mono font-black uppercase inline-flex items-center gap-1"
                          title="Cargar planilla 5v5"
                        >
                          <ClipboardList className="w-3.5 h-3.5" /> Planilla
                        </Link>
                        <Link
                          href={`/admin/partidas/${p.id}/editar`}
                          className="p-2 rounded bg-black/50 hover:bg-white/10 border border-white/15 text-brand-cream"
                          title="Editar partida"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Link>
                        <form action={deletePartidaAction.bind(null, p.id)}>
                          <button
                            type="submit"
                            className="p-2 rounded bg-black/50 hover:bg-rose-900/70 border border-white/15 hover:border-rose-500/50 text-brand-cream-muted hover:text-rose-100 transition-colors"
                            title="Eliminar partida"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredPartidas.length === 0 && (
              <div className="text-center py-12 text-brand-cream-muted text-sm font-mono">
                No se encontraron partidas con los filtros seleccionados.
              </div>
            )}
          </div>
        </section>
      )}

      {/* ===================== TAB 04: TORNEOS ===================== */}
      {activeTab === 'torneos' && (
        <section className="space-y-4 animate-slash-in">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-mono text-brand-cream-muted">
              Activá la edición principal, ajustá el precio e inscripciones y generá el bracket.
            </p>
            <Link href="/admin/torneos/crear" className={ADMIN_BTN_PRIMARY}>
              <Plus className="w-3.5 h-3.5" />
              <span>Crear Torneo</span>
            </Link>
          </div>

          <div className="grid gap-4">
            {torneos.map((t) => (
              <div
                key={t.id}
                className={`${ADMIN_CARD_HUD} p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  t.activo ? 'border-brand-cream/55' : ''
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-2xl text-brand-cream-bright uppercase leading-none">
                      {t.nombre}
                    </h3>
                    {t.activo && (
                      <span className="px-2 py-0.5 clip-slash-sm bg-brand-cream text-brand-surface-alt text-[9px] font-mono font-black uppercase tracking-widest">
                        Activo
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded bg-black/55 border border-white/15 text-[10px] font-mono uppercase text-brand-cream-muted">
                      {t.estado}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded border text-[9px] font-mono uppercase ${
                        t.inscripciones_abiertas !== false
                          ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                          : 'bg-rose-950/60 border-rose-500/40 text-rose-200'
                      }`}
                    >
                      {t.inscripciones_abiertas !== false ? 'Insc. abiertas' : 'Insc. cerradas'}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-brand-cream-muted">
                    {t.equipo_count} / {MAX_EQUIPOS_TORNEO} equipos ·{' '}
                    {Number(t.precio_inscripcion ?? 0) > 0
                      ? formatARS(Number(t.precio_inscripcion))
                      : 'Sin cargo'}
                    {t.fecha_inicio ? ` · Inicio: ${t.fecha_inicio}` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!t.activo && (
                    <form action={activateTorneoAction.bind(null, t.id)}>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 bg-emerald-950/65 hover:bg-emerald-800/80 border border-emerald-500/45 text-emerald-200 text-[11px] font-mono font-bold uppercase px-3 py-2 rounded transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Activar
                      </button>
                    </form>
                  )}
                  <Link href={`/admin/torneos/${t.id}`} className={ADMIN_BTN_SECONDARY}>
                    <GitFork className="w-3.5 h-3.5" /> Editar / Bracket
                  </Link>
                  <form action={deleteTorneoAction.bind(null, t.id)}>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 bg-black/50 hover:bg-rose-900/70 border border-white/15 hover:border-rose-500/50 text-brand-cream-muted hover:text-rose-100 text-[11px] font-mono font-bold uppercase px-3 py-2 rounded transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Eliminar
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ===================== TAB 05: EQUIPOS ===================== */}
      {activeTab === 'equipos' && (
        <section className="space-y-4 animate-slash-in">
          <div className={`${ADMIN_CARD_SM_HUD} p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
            <div className="relative flex-1 max-w-sm">
              <Search className="w-3.5 h-3.5 text-brand-cream-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={equipoQuery}
                onChange={(e) => setEquipoQuery(e.target.value)}
                placeholder="Buscar escuadra o siglas..."
                className={`${ADMIN_INPUT_HUD} pl-9 py-2 text-xs`}
              />
            </div>

            <Link href="/admin/equipos/crear" className={ADMIN_BTN_PRIMARY}>
              <Plus className="w-3.5 h-3.5" />
              <span>Nuevo Equipo</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredEquipos.map((eq) => (
              <div
                key={eq.id}
                className={`${ADMIN_CARD_SM_HUD} p-4 flex items-center justify-between gap-3 hover:border-brand-cream/35 transition-colors`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-lg bg-black/60 border border-white/15 p-1.5 flex items-center justify-center shrink-0">
                    <img
                      src={eq.logo_url || '/images/default-team.svg'}
                      alt={eq.nombre}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-brand-cream-bright truncate">
                      {eq.nombre}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-mono text-brand-cream-muted mt-0.5">
                      <span className="px-1.5 py-0.5 rounded bg-black/60 border border-white/10 text-brand-cream font-bold">
                        {eq.siglas}
                      </span>
                      <span>{rosterCountByTeam.get(eq.id) ?? 0} jug.</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <Link
                    href={`/admin/equipos/${eq.id}`}
                    className="p-2 rounded bg-black/50 hover:bg-white/10 border border-white/15 text-brand-cream"
                    title="Editar equipo y roster"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </Link>
                  <form action={deleteEquipoAction.bind(null, eq.id)}>
                    <button
                      type="submit"
                      className="p-2 rounded bg-black/50 hover:bg-rose-900/70 border border-white/15 hover:border-rose-500/50 text-brand-cream-muted hover:text-rose-100 transition-colors"
                      title="Eliminar equipo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>

          {filteredEquipos.length === 0 && (
            <div className={`${ADMIN_CARD_SM_HUD} p-10 text-center text-sm font-mono text-brand-cream-muted`}>
              No se encontraron equipos.
            </div>
          )}
        </section>
      )}

      {/* ===================== TAB 06: JUGADORES ===================== */}
      {activeTab === 'jugadores' && (
        <section className="space-y-4 animate-slash-in">
          <div className={`${ADMIN_CARD_SM_HUD} p-4 flex flex-wrap items-center justify-between gap-3`}>
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-brand-cream-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={jugadorQuery}
                  onChange={(e) => setJugadorQuery(e.target.value)}
                  placeholder="Buscar invocador o equipo..."
                  className={`${ADMIN_INPUT_HUD} pl-9 py-2 text-xs`}
                />
              </div>

              <select
                value={jugadorRolFilter}
                onChange={(e) => setJugadorRolFilter(e.target.value)}
                className={`${ADMIN_SELECT_HUD} w-auto py-2`}
              >
                <option value="todos">Todos los roles</option>
                <option value="TOP">TOP</option>
                <option value="JUNGLE">JUNGLE</option>
                <option value="MID">MID</option>
                <option value="ADC">ADC</option>
                <option value="SUPPORT">SUPPORT</option>
                <option value="agentes_libres">Agentes Libres</option>
              </select>
            </div>

            <Link href="/admin/jugadores/crear" className={ADMIN_BTN_PRIMARY}>
              <Plus className="w-3.5 h-3.5" />
              <span>Nuevo Jugador</span>
            </Link>
          </div>

          <div className={`${ADMIN_CARD_HUD} overflow-x-auto`}>
            <table className="w-full text-left text-sm">
              <thead className="bg-black/60 text-[10px] font-mono uppercase tracking-[0.2em] text-brand-cream-muted border-b border-white/10">
                <tr>
                  <th className="p-4">Invocador</th>
                  <th className="p-4">Equipo</th>
                  <th className="p-4">Tipo</th>
                  <th className="p-4">Posición</th>
                  <th className="p-4">Rango</th>
                  <th className="p-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filteredJugadores.map((j) => (
                  <tr key={j.id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="p-4 font-bold text-brand-cream-bright">
                      {j.nombre_invocador}
                    </td>
                    <td className="p-4">
                      {j.equipo ? (
                        <div className="inline-flex items-center gap-2 text-xs text-brand-cream">
                          {j.equipo.logo_url && (
                            <img
                              src={j.equipo.logo_url}
                              alt={j.equipo.siglas}
                              className="w-5 h-5 object-contain shrink-0"
                            />
                          )}
                          <span>{j.equipo.nombre}</span>
                        </div>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-amber-950/55 border border-amber-500/35 text-[10px] font-mono text-amber-200 uppercase">
                          Agente Libre
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded bg-black/55 border border-white/15 text-[10px] font-mono font-bold text-brand-cream uppercase">
                        {j.tipo_rol}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-xs font-bold text-brand-cream-bright">
                      {j.rol_juego || '-'}
                    </td>
                    <td className="p-4 font-mono text-xs text-brand-cream-muted">
                      {j.rango_actual || '-'}
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/admin/jugadores/${j.id}`}
                          className="p-2 rounded bg-black/50 hover:bg-white/10 border border-white/15 text-brand-cream"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Link>
                        <form action={deleteJugadorAction.bind(null, j.id)}>
                          <button
                            type="submit"
                            className="p-2 rounded bg-black/50 hover:bg-rose-900/70 border border-white/15 hover:border-rose-500/50 text-brand-cream-muted hover:text-rose-100 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredJugadores.length === 0 && (
              <div className="text-center py-12 text-brand-cream-muted text-sm font-mono">
                No se encontraron jugadores con ese criterio.
              </div>
            )}
          </div>
        </section>
      )}
      {/* ===================== TAB 07: CLIPS ===================== */}
      {activeTab === 'clips' && (
        <section className="space-y-4 animate-slash-in">
          <div className={`${ADMIN_CARD_SM_HUD} p-4 flex flex-wrap items-center justify-between gap-3`}>
            <div>
              <h2 className="font-display text-2xl uppercase text-brand-cream-bright leading-none">
                Moderación de Clips
              </h2>
              <p className="text-[11px] font-mono text-brand-cream-muted mt-1">
                Aprobá los clips enviados por usuarios registrados para que aparezcan en /clips.
              </p>
            </div>
            <Link href="/clips" className={ADMIN_BTN_SECONDARY}>
              <Video className="w-3.5 h-3.5" />
              <span>Ver Muro Público</span>
            </Link>
          </div>

          {clips.length === 0 ? (
            <div className={`${ADMIN_CARD_SM_HUD} p-10 text-center text-sm font-mono text-brand-cream-muted`}>
              Todavía no hay clips enviados por usuarios.
            </div>
          ) : (
            <div className="space-y-3">
              {clips.map((clip) => (
                <article
                  key={clip.id}
                  className={`${ADMIN_CARD_HUD} p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-brand-cream-bright truncate">
                        {clip.titulo}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded border text-[9px] font-mono font-bold uppercase ${
                          clip.estado === 'PENDIENTE'
                            ? 'bg-amber-950/75 border-amber-400/50 text-amber-200'
                            : clip.estado === 'RECHAZADO'
                              ? 'bg-rose-950/75 border-rose-500/45 text-rose-200'
                              : 'bg-emerald-950/75 border-emerald-400/50 text-emerald-200'
                        }`}
                      >
                        {clip.estado}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-brand-cream-muted">
                      <span>{clip.creador_handle}</span>
                      <span>{clip.plataforma}</span>
                      <span>{clip.categoria}</span>
                      <span>{clip.vistas_reportadas} vistas</span>
                      <a
                        href={clip.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-brand-cream underline underline-offset-2 truncate max-w-[260px]"
                      >
                        {clip.url}
                      </a>
                    </div>
                  </div>

                  <ClipAdminActions clipId={clip.id} estado={clip.estado} />
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
