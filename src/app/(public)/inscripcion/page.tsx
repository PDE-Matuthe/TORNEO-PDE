import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft, Radio } from 'lucide-react'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getTorneoActivo } from '@/lib/queries/torneos'
import { MAX_EQUIPOS_TORNEO } from '@/lib/inscripciones-constants'
import { isMercadoPagoConfigured } from '@/lib/services/mercadopago'
import { isLocalDbEnabled } from '@/lib/env'
import { InscripcionForm, type ExistingInscripcion } from './InscripcionForm'

export const dynamic = 'force-dynamic'

export default async function InscripcionPage({
  searchParams,
}: {
  searchParams: Promise<{ pago?: string }>
}) {
  const { pago } = await searchParams
  const supabase = await createSupabaseServerClient()
  if (!supabase) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-20 text-center text-brand-cream">
        Configuración de Supabase pendiente.
      </main>
    )
  }

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login?redirectTo=/inscripcion')
  }

  const torneo = await getTorneoActivo()
  if (!torneo) {
    return (
      <main className="min-h-screen bg-[#050203] flex items-center justify-center px-4 py-24 text-center">
        <div className="bg-[#110809]/85 border border-brand-cream/25 clip-slash p-10 space-y-3 max-w-lg">
          <h1 className="font-display text-4xl uppercase text-brand-cream-bright">
            Inscripciones cerradas
          </h1>
          <p className="text-sm text-brand-cream-muted">
            Todavía no hay un torneo activo habilitado para recibir inscripciones.
          </p>
        </div>
      </main>
    )
  }

  const [aprobadosRes, pendientesRes, equiposRes, inscRes] = await Promise.all([
    supabase
      .from('inscripciones')
      .select('id', { count: 'exact', head: true })
      .eq('torneo_id', torneo.id)
      .eq('estado', 'APROBADO'),
    supabase
      .from('inscripciones')
      .select('id', { count: 'exact', head: true })
      .eq('torneo_id', torneo.id)
      .eq('estado', 'PENDIENTE'),
    supabase
      .from('torneo_equipos')
      .select('equipo_id', { count: 'exact', head: true })
      .eq('torneo_id', torneo.id),
    supabase
      .from('inscripciones')
      .select('*, inscripcion_jugadores(*)')
      .eq('torneo_id', torneo.id)
      .eq('capitan_user_id', user.id)
      .maybeSingle(),
  ])

  const inscRaw = inscRes.data
  const existing: ExistingInscripcion | null = inscRaw
    ? {
        id: inscRaw.id,
        nombre_equipo: inscRaw.nombre_equipo,
        siglas: inscRaw.siglas,
        logo_url: inscRaw.logo_url,
        pais_provincia: inscRaw.pais_provincia ?? null,
        capitan_nombre: inscRaw.capitan_nombre ?? null,
        contacto_discord: inscRaw.contacto_discord,
        contacto_adicional: inscRaw.contacto_adicional ?? null,
        monto_pago: inscRaw.monto_pago ?? null,
        mp_qr_data: inscRaw.mp_qr_data ?? null,
        mp_init_point: inscRaw.mp_init_point ?? null,
        mp_payment_id: inscRaw.mp_payment_id ?? null,
        pagado_at: inscRaw.pagado_at ?? null,
        estado: inscRaw.estado,
        notas_admin: inscRaw.notas_admin,
        jugadores: Array.isArray(inscRaw.inscripcion_jugadores)
          ? inscRaw.inscripcion_jugadores
          : [],
      }
    : null

  const aprobados = Math.max(aprobadosRes.count ?? 0, equiposRes.count ?? 0)
  const pendientes = pendientesRes.count ?? 0
  const cuposRestantes = Math.max(0, MAX_EQUIPOS_TORNEO - aprobados)
  const fillPct = Math.min(100, Math.round((aprobados / MAX_EQUIPOS_TORNEO) * 100))
  const precioInscripcion = Number(torneo.precio_inscripcion ?? 0)
  const mpConfigured = isMercadoPagoConfigured()
  const isLocalDemo = isLocalDbEnabled() && !mpConfigured

  return (
    <div className="relative min-h-screen bg-[#050203] text-brand-cream flex flex-col overflow-x-clip">
      {/* Atmósfera del bosque nocturno idéntica al Login/Register */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 60% at 32% 46%, rgba(124,18,22,0.46) 0%, rgba(56,8,10,0.28) 45%, rgba(5,2,3,0.98) 80%)',
          }}
        />
        <div className="absolute inset-0 bg-grid-pde opacity-45" />

        {/* Haces de luz volumétrica */}
        <div
          className="absolute -top-24 left-[20%] w-44 h-[120vh] blur-2xl origin-top -rotate-[16deg]"
          style={{
            background:
              'linear-gradient(to bottom, rgba(245,240,235,0.09) 0%, rgba(245,240,235,0.02) 55%, transparent 100%)',
          }}
        />
        <div
          className="absolute -top-24 right-[18%] w-52 h-[120vh] blur-2xl origin-top rotate-[10deg]"
          style={{
            background:
              'linear-gradient(to bottom, rgba(180,24,30,0.14) 0%, rgba(116,20,21,0.04) 55%, transparent 100%)',
          }}
        />

        {/* Horizonte de pinos de Punilla en silueta */}
        <svg
          viewBox="0 0 1440 520"
          preserveAspectRatio="xMidYMax slice"
          className="absolute inset-x-0 bottom-0 h-[50vh] w-full opacity-90"
        >
          <path
            d="M0,520 L0,330 L35,285 L52,315 L78,245 L104,295 L130,210 L158,280 L185,235 L212,292 L245,195 L278,278 L312,228 L345,288 L378,205 L408,268 L442,225 L476,282 L515,248 L552,295 L592,262 L630,308 L675,274 L720,315 L765,274 L810,308 L848,262 L888,295 L925,248 L964,282 L998,225 L1032,268 L1062,205 L1095,288 L1128,228 L1162,278 L1195,195 L1228,292 L1255,235 L1282,280 L1310,210 L1336,295 L1362,245 L1388,315 L1405,285 L1440,330 L1440,520 Z"
            fill="#190507"
          />
          <path
            d="M0,520 L0,372 L42,320 L74,358 L112,268 L146,340 L184,238 L220,332 L258,264 L296,342 L338,228 L376,334 L418,260 L458,338 L498,256 L540,328 L585,292 L632,348 L682,318 L720,356 L768,318 L818,348 L862,292 L906,328 L948,256 L988,338 L1028,260 L1068,334 L1108,228 L1148,342 L1186,264 L1224,332 L1262,238 L1298,340 L1334,268 L1372,358 L1406,320 L1440,372 L1440,520 Z"
            fill="#0b0204"
          />
        </svg>

        <div
          className="absolute inset-x-0 bottom-0 h-44"
          style={{
            background:
              'linear-gradient(to top, rgba(5,2,3,0.96) 0%, rgba(71,10,11,0.26) 52%, transparent 100%)',
          }}
        />
      </div>

      {/* Barra HUD superior de telemetría igual al Login/Register */}
      <div className="relative z-20 w-full border-b border-white/10 bg-black/45 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo-pde.jpg"
              alt="Punilla Deers Esports"
              className="w-8 h-8 rounded-md object-cover border border-brand-cream/40 shadow-lg"
            />
            <div className="leading-none">
              <div className="text-sm sm:text-base font-black italic uppercase tracking-tighter text-brand-cream-bright">
                PUNILLA DEERS <span className="text-brand-cream/75">ESPORTS</span>
              </div>
              <div className="text-[9px] font-mono uppercase tracking-[0.26em] text-brand-cream-muted mt-0.5">
                PORTAL DE INSCRIPCIÓN // 3 PASOS
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-4 px-4 py-1.5 rounded-lg bg-[#13090b]/85 border border-white/10">
            <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider">
              <Radio className="w-3.5 h-3.5 text-red-400 animate-pulse" />
              <span className="text-brand-cream-muted">{torneo.nombre}:</span>
              <span className="font-black text-brand-cream-bright">
                {aprobados} / {MAX_EQUIPOS_TORNEO} CONFIRMADOS
              </span>
            </div>

            <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-500 to-brand-cream"
                style={{ width: `${Math.max(8, fillPct)}%` }}
              />
            </div>

            <span className="text-[10px] font-mono uppercase tracking-wider text-brand-cream">
              {pendientes > 0
                ? `${pendientes} EN REVISIÓN`
                : `${cuposRestantes} DISPONIBLES`}
            </span>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-mono font-bold uppercase tracking-wider text-brand-cream hover:text-brand-cream-bright transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver al Inicio</span>
          </Link>
        </div>
      </div>

      {/* Composición dividida principal */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-8 pb-20 space-y-6">
        {pago === 'ok' && (
          <div className="p-4 rounded-lg bg-emerald-950/60 border border-emerald-500/50 text-emerald-100 text-sm backdrop-blur-md">
            ¡Pago enviado en Mercado Pago! Apenas se acredite verás el estado{' '}
            <strong>Pago aprobado · En espera de aprobación del Admin</strong>.
          </div>
        )}

        {pago === 'error' && (
          <div className="p-4 rounded-lg bg-rose-950/60 border border-rose-500/50 text-rose-100 text-sm backdrop-blur-md">
            El pago no se pudo completar. Podés reintentar escaneando el QR o usando el
            botón de Mercado Pago.
          </div>
        )}

        <InscripcionForm
          torneoId={torneo.id}
          torneoNombre={torneo.nombre}
          aprobados={aprobados}
          maxEquipos={MAX_EQUIPOS_TORNEO}
          precioInscripcion={precioInscripcion}
          mpConfigured={mpConfigured}
          isLocalDemo={isLocalDemo}
          existing={existing}
        />
      </main>
    </div>
  )
}
