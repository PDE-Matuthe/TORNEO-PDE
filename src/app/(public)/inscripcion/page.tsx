import { redirect } from 'next/navigation'
import { Radio } from 'lucide-react'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getTorneoActivo } from '@/lib/queries/torneos'
import { MAX_EQUIPOS_TORNEO } from '@/lib/inscripciones-constants'
import { isMercadoPagoConfigured } from '@/lib/services/mercadopago'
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

  const { count: aprobadosCount } = await supabase
    .from('inscripciones')
    .select('id', { count: 'exact', head: true })
    .eq('torneo_id', torneo.id)
    .eq('estado', 'APROBADO')

  const { data: inscRaw } = await supabase
    .from('inscripciones')
    .select('*, inscripcion_jugadores(*)')
    .eq('torneo_id', torneo.id)
    .eq('capitan_user_id', user.id)
    .maybeSingle()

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
        estado: inscRaw.estado,
        notas_admin: inscRaw.notas_admin,
        jugadores: Array.isArray(inscRaw.inscripcion_jugadores)
          ? inscRaw.inscripcion_jugadores
          : [],
      }
    : null

  const aprobados = aprobadosCount ?? 0
  const fillPct = Math.min(100, Math.round((aprobados / MAX_EQUIPOS_TORNEO) * 100))
  const precioInscripcion = Number(torneo.precio_inscripcion ?? 0)
  const mpConfigured = isMercadoPagoConfigured()

  return (
    <div className="relative min-h-screen bg-[#050203] text-brand-cream overflow-x-clip">
      {/* Atmósfera del bosque nocturno igual al login/register */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 72% 58% at 50% 24%, rgba(124,18,22,0.44) 0%, rgba(56,8,10,0.26) 46%, rgba(5,2,3,0.98) 82%)',
          }}
        />
        <div className="absolute inset-0 bg-grid-pde opacity-45" />

        {/* Haces de luz volumétrica */}
        <div
          className="absolute -top-24 left-[18%] w-48 h-[120vh] blur-2xl origin-top -rotate-[16deg]"
          style={{
            background:
              'linear-gradient(to bottom, rgba(245,240,235,0.08) 0%, rgba(245,240,235,0.02) 55%, transparent 100%)',
          }}
        />
        <div
          className="absolute -top-24 right-[18%] w-52 h-[120vh] blur-2xl origin-top rotate-[12deg]"
          style={{
            background:
              'linear-gradient(to bottom, rgba(180,24,30,0.14) 0%, rgba(116,20,21,0.04) 55%, transparent 100%)',
          }}
        />

        {/* Horizonte de pinos */}
        <svg
          viewBox="0 0 1440 520"
          preserveAspectRatio="xMidYMax slice"
          className="absolute inset-x-0 bottom-0 h-[48vh] w-full opacity-85"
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

      <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-24 space-y-7">
        {/* Cabecera estilo consola HUD */}
        <header className="relative bg-[#110809]/80 backdrop-blur-2xl border border-brand-cream/25 clip-slash p-6 sm:p-8 shadow-[0_24px_70px_rgba(0,0,0,0.8)] space-y-5">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-brand-cream/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-brand-cream/70"
          />

          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 bg-brand-surface-alt/90 border border-brand-cream/35 clip-slash-sm text-[10px] font-mono font-bold uppercase tracking-[0.24em] text-brand-cream-bright">
              <Radio className="w-3 h-3 text-red-400 animate-pulse" />
              <span>{torneo.nombre}</span>
              <span>{'//'}</span>
              <span>32 EQUIPOS BO1</span>
            </span>

            {/* Medidor de cupos en vivo */}
            <div className="flex items-center gap-3 px-3.5 py-1.5 rounded-lg bg-black/50 border border-white/10">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-brand-cream-bright">
                {aprobados} / {MAX_EQUIPOS_TORNEO} CONFIRMADOS
              </span>
              <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-red-500 to-brand-cream"
                  style={{ width: `${Math.max(8, fillPct)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-4xl sm:text-6xl uppercase tracking-tight leading-[0.9] text-brand-cream-bright drop-shadow-[0_8px_28px_rgba(0,0,0,0.85)]">
              <span>INSCRIPCIÓN </span>
              <span className="text-outline-cream">DE CAPITÁN</span>
            </h1>
            <p className="text-xs sm:text-sm text-brand-cream/85 max-w-2xl leading-relaxed border-l-2 border-brand-cream pl-3.5">
              Registrá tu escuadra para el torneo de eliminación directa (32 equipos).
              Siglas de <strong>máximo 3 letras</strong>, <strong>5 titulares obligatorios</strong>{' '}
              y hasta <strong>2 suplentes opcionales</strong>.
            </p>
          </div>
        </header>

        {pago === 'ok' && (
          <div className="p-4 rounded-lg bg-emerald-950/60 border border-emerald-500/50 text-emerald-100 text-sm backdrop-blur-md">
            ¡Pago enviado en Mercado Pago! Si todavía no cambió el estado a APROBADO,
            aguardá unos segundos mientras llega la confirmación automática.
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
          precioInscripcion={precioInscripcion}
          mpConfigured={mpConfigured}
          existing={existing}
        />
      </main>
    </div>
  )
}
