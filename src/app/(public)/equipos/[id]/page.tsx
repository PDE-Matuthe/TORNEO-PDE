import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { getEquipoById } from '@/lib/queries/equipos'
import { getJugadoresByEquipo } from '@/lib/queries/jugadores'
import { RosterShowcase } from '@/components/equipos/RosterShowcase'

export const dynamic = 'force-dynamic'

export default async function EquipoDetallePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const equipo = await getEquipoById(id)
  if (!equipo) notFound()

  const jugadores = await getJugadoresByEquipo(id)
  const titulares = jugadores.filter((j) => j.tipo_rol === 'TITULAR')
  const suplentes = jugadores.filter((j) => j.tipo_rol === 'SUPLENTE')
  const staff = jugadores.filter((j) => j.tipo_rol === 'COACH' || j.tipo_rol === 'STAFF')

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-14 overflow-x-clip">
      <div className="relative bg-brand-obsidian bg-grid-pde border border-brand-border clip-slash p-8 md:p-12 flex flex-col md:flex-row items-center gap-8 shadow-2xl overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-cream/60 to-transparent animate-glow-line" />

        <Link
          href="/equipos"
          className="absolute top-6 right-6 z-10 text-brand-cream-muted hover:text-brand-cream-bright inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </Link>

        <div className="w-36 h-36 md:w-48 md:h-48 shrink-0 animate-float3d">
          <img
            src={equipo.logo_url || '/images/default-team.svg'}
            alt={equipo.nombre}
            className="w-full h-full object-contain drop-shadow-[0_14px_28px_rgba(0,0,0,0.65)]"
          />
        </div>

        <div className="text-center md:text-left animate-slash-in space-y-3">
          <div className="inline-block px-3.5 py-1 bg-brand-cream text-brand-surface-alt font-mono font-black text-sm clip-slash-sm uppercase tracking-[0.25em]">
            {equipo.siglas}
          </div>

          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl text-brand-cream-bright uppercase tracking-tight leading-none">
            {equipo.nombre}
          </h1>

          <div className="pt-1 flex flex-wrap items-center justify-center md:justify-start gap-3 text-[11px] font-mono font-bold uppercase tracking-widest text-brand-cream-muted">
            <span className="text-brand-cream">{titulares.length} Titulares</span>
            <span className="text-brand-border">•</span>
            <span>{suplentes.length} Reservas</span>
            <span className="text-brand-border">•</span>
            <span>{staff.length} Staff</span>
          </div>
        </div>
      </div>

      {jugadores.length === 0 ? (
        <div className="text-center py-16 bg-brand-surface border border-brand-border border-dashed clip-slash text-brand-cream-muted">
          El roster de este equipo aún no ha sido cargado.
        </div>
      ) : (
        <RosterShowcase titulares={titulares} suplentes={suplentes} staff={staff} />
      )}
    </div>
  )
}
