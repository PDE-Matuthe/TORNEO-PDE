import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getTorneoActivo } from '@/lib/queries/torneos'
import { formatARS, MAX_EQUIPOS_TORNEO, type InscripcionEstado } from '@/lib/inscripciones-constants'
import { InscripcionAdminActions } from './InscripcionAdminActions'

export const dynamic = 'force-dynamic'

interface InscripcionRow {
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

export default async function AdminInscripcionesPage() {
  const supabase = await createSupabaseServerClient()
  const torneo = await getTorneoActivo()

  if (!supabase || !torneo) {
    return (
      <div className="p-6 text-sm text-brand-cream-muted">
        Configura Supabase y activa un torneo para revisar inscripciones.
      </div>
    )
  }

  const { data } = await supabase
    .from('inscripciones')
    .select('*, inscripcion_jugadores(*)')
    .eq('torneo_id', torneo.id)
    .order('created_at', { ascending: false })

  const inscripciones = (data ?? []) as InscripcionRow[]
  const pendientesPago = inscripciones.filter((i) => i.estado === 'PENDIENTE_PAGO').length
  const pendientes = inscripciones.filter((i) => i.estado === 'PENDIENTE').length
  const aprobados = inscripciones.filter((i) => i.estado === 'APROBADO').length

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-brand-border pb-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-brand-cream-muted">
            {torneo.nombre}
            {Number(torneo.precio_inscripcion ?? 0) > 0
              ? ` · ${formatARS(Number(torneo.precio_inscripcion))}`
              : ' · Sin cargo'}
          </p>
          <h1 className="font-display text-3xl uppercase text-brand-cream-bright">
            Inscripciones de Equipos
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase">
          {pendientesPago > 0 && (
            <span className="px-3 py-1 bg-sky-950/60 border border-sky-500/40 text-sky-200">
              Esperando Pago: {pendientesPago}
            </span>
          )}
          <span className="px-3 py-1 bg-amber-950/60 border border-amber-500/40 text-amber-200">
            Pendientes: {pendientes}
          </span>
          <span className="px-3 py-1 bg-emerald-950/60 border border-emerald-500/40 text-emerald-200">
            Aprobados: {aprobados} / {MAX_EQUIPOS_TORNEO}
          </span>
        </div>
      </header>

      {inscripciones.length === 0 ? (
        <div className="bg-brand-surface-alt/60 border border-brand-border p-8 text-center text-sm text-brand-cream-muted">
          Todavía no hay inscripciones enviadas para este torneo.
        </div>
      ) : (
        <div className="space-y-4">
          {inscripciones.map((insc) => {
            const jugadores = [...(insc.inscripcion_jugadores ?? [])].sort(
              (a, b) => a.orden - b.orden
            )
            const titulares = jugadores.filter((j) => j.tipo_rol === 'TITULAR')
            const suplentes = jugadores.filter((j) => j.tipo_rol === 'SUPLENTE')

            return (
              <div
                key={insc.id}
                className="bg-brand-surface-alt/70 border border-brand-border p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    {insc.logo_url ? (
                      <img
                        src={insc.logo_url}
                        alt={`Logo ${insc.nombre_equipo}`}
                        className="w-14 h-14 rounded-lg object-cover border border-brand-cream/30 bg-black/50 shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-lg border border-brand-border bg-brand-obsidian flex items-center justify-center font-mono text-xs font-black text-brand-cream-muted shrink-0">
                        {insc.siglas}
                      </div>
                    )}

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-display text-2xl uppercase text-brand-cream-bright">
                          {insc.nombre_equipo}
                        </span>
                        <span className="px-2 py-0.5 text-[11px] font-mono bg-brand-obsidian border border-brand-border text-brand-cream">
                          {insc.siglas}
                        </span>
                        <span
                          className={`px-2 py-0.5 text-[10px] font-mono uppercase ${
                            insc.estado === 'APROBADO'
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                              : insc.estado === 'RECHAZADO'
                                ? 'bg-rose-950 text-rose-300 border border-rose-500/40'
                                : insc.estado === 'PENDIENTE_PAGO'
                                  ? 'bg-sky-950 text-sky-300 border border-sky-500/40'
                                  : insc.pagado_at || insc.mp_payment_id
                                    ? 'bg-emerald-950/70 text-emerald-200 border border-emerald-400/50'
                                    : 'bg-amber-950 text-amber-300 border border-amber-500/40'
                          }`}
                        >
                          {insc.estado === 'PENDIENTE_PAGO'
                            ? 'PEND. PAGO'
                            : insc.estado === 'PENDIENTE' &&
                                (insc.pagado_at || insc.mp_payment_id)
                              ? 'PAGO APROBADO · ESPERANDO DECISIÓN ADMIN'
                              : insc.estado === 'PENDIENTE'
                                ? 'PENDIENTE (SIN PAGO MP)'
                                : insc.estado}
                        </span>
                        {insc.mp_payment_id && (
                          <span className="px-2 py-0.5 text-[10px] font-mono bg-emerald-950/60 border border-emerald-500/30 text-emerald-200">
                            MP #{insc.mp_payment_id}
                            {insc.monto_pago ? ` · ${formatARS(Number(insc.monto_pago))}` : ''}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono text-brand-cream-muted">
                        {insc.pais_provincia && <span>{insc.pais_provincia}</span>}
                        {insc.capitan_nombre && <span>Cap: {insc.capitan_nombre}</span>}
                        {insc.contacto_discord && <span>Discord: {insc.contacto_discord}</span>}
                        {insc.contacto_adicional && <span>Contacto: {insc.contacto_adicional}</span>}
                      </div>

                      {insc.notas_admin && (
                        <p className="text-xs text-rose-300">Nota: {insc.notas_admin}</p>
                      )}
                    </div>
                  </div>

                  <InscripcionAdminActions
                    inscripcionId={insc.id}
                    estado={insc.estado}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-brand-border/60 text-xs">
                  <div>
                    <div className="font-mono uppercase text-[10px] text-brand-cream-muted mb-2">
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

                  <div>
                    <div className="font-mono uppercase text-[10px] text-brand-cream-muted mb-2">
                      Suplentes ({suplentes.length})
                    </div>
                    {suplentes.length === 0 ? (
                      <p className="text-brand-cream-muted italic">Sin suplentes</p>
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
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
