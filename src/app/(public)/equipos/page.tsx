import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getTorneoActivo } from '@/lib/queries/torneos'
import { getEquiposByTorneo } from '@/lib/queries/equipos'
import { EquiposHeroIntro } from '@/components/equipos/EquiposHeroIntro'
import { RevealOnScroll } from '@/components/home/RevealOnScroll'
import { TiltCard3D } from '@/components/home/TiltCard3D'

export const dynamic = 'force-dynamic'

export default async function EquiposPublicPage() {
  const torneo = await getTorneoActivo()
  const equipos = torneo ? await getEquiposByTorneo(torneo.id) : []

  return (
    <div className="overflow-x-clip">
      <EquiposHeroIntro torneoNombre={torneo?.nombre} equipos={equipos} />

      <section id="equipos-grid" className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-10">
        <RevealOnScroll variant="slash">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-brand-border/60 pb-4">
            <div>
              <div className="text-[11px] font-mono font-bold uppercase tracking-[0.25em] text-brand-cream-muted mb-1">
                ROSTERS OFICIALES
              </div>
              <h2 className="font-display text-3xl sm:text-5xl uppercase tracking-tight text-brand-cream-bright">
                ESCUADRAS INSCRITAS
              </h2>
            </div>
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-brand-cream-muted">
              {equipos.length} {equipos.length === 1 ? 'Equipo' : 'Equipos'}
            </span>
          </div>
        </RevealOnScroll>

        {equipos.length === 0 ? (
          <div className="text-center py-20 bg-brand-surface border border-brand-border border-dashed clip-slash text-brand-cream-muted">
            Todavía no hay equipos inscritos en el torneo activo.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {equipos.map((eq, idx) => (
              <RevealOnScroll key={eq.id} variant="scale" delayMs={(idx % 4) * 80}>
                <TiltCard3D maxTilt={6}>
                  <Link
                    href={`/equipos/${eq.id}`}
                    className="group pde-shimmer-card relative bg-brand-surface border border-brand-border hover:border-brand-cream clip-slash p-6 flex flex-col items-center text-center transition-colors h-full"
                  >
                    <span className="self-start text-[10px] font-mono font-bold uppercase tracking-widest text-brand-cream-muted mb-2">
                      #{String(idx + 1).padStart(2, '0')}
                    </span>

                    <div className="w-24 h-24 mb-4 flex items-center justify-center">
                      <img
                        src={eq.logo_url || '/images/default-team.svg'}
                        alt={eq.nombre}
                        className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
                      />
                    </div>

                    <h3 className="text-xl font-black text-brand-cream-bright italic uppercase tracking-tight">
                      {eq.nombre}
                    </h3>

                    <span className="mt-2 px-3 py-0.5 bg-brand-cream text-brand-surface-alt text-xs font-black uppercase tracking-widest clip-slash-sm">
                      {eq.siglas}
                    </span>

                    <div className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-widest text-brand-cream-muted group-hover:text-brand-cream-bright transition-colors">
                      <span>Ver roster</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                </TiltCard3D>
              </RevealOnScroll>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
