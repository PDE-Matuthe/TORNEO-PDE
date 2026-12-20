import { redirect } from 'next/navigation'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getTorneoActivo } from '@/lib/queries/torneos'
import { MAX_EQUIPOS_TORNEO } from '@/lib/inscripciones-constants'
import { InscripcionForm, type ExistingInscripcion } from './InscripcionForm'

export const dynamic = 'force-dynamic'

export default async function InscripcionPage() {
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
      <main className="max-w-3xl mx-auto px-4 py-24 text-center space-y-3">
        <h1 className="font-display text-4xl uppercase text-brand-cream-bright">
          Inscripciones cerradas
        </h1>
        <p className="text-sm text-brand-cream-muted">
          Todavía no hay un torneo activo habilitado para recibir inscripciones.
        </p>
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
      contacto_discord: inscRaw.contacto_discord,
      estado: inscRaw.estado,
      notas_admin: inscRaw.notas_admin,
      jugadores: Array.isArray(inscRaw.inscripcion_jugadores)
        ? inscRaw.inscripcion_jugadores
        : [],
    }
    : null

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-28 pb-20 space-y-8">
      <header className="space-y-3 border-b border-brand-border pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-surface-alt border border-brand-cream/40 clip-slash-sm text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-brand-cream-bright">
          <span>{torneo.nombre}</span>
          <span>{'//'}</span>
          <span>
            {aprobadosCount ?? 0} / {MAX_EQUIPOS_TORNEO} EQUIPOS APROBADOS
          </span>
        </div>
        <h1 className="font-display text-4xl sm:text-6xl uppercase text-brand-cream-bright leading-none">
          Inscripción de Capitán
        </h1>
        <p className="text-sm text-brand-cream max-w-2xl">
          Registrá tu equipo para el torneo de eliminación directa (32 equipos).
          Se requieren <strong>5 jugadores titulares obligatorios</strong> y hasta{' '}
          <strong>2 suplentes opcionales</strong>. Tu inscripción quedará en estado{' '}
          <strong>PENDIENTE</strong> hasta que un administrador la apruebe.
        </p>
      </header>

      <InscripcionForm torneoId={torneo.id} existing={existing} />
    </main>
  )
}
