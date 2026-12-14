import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronRight } from 'lucide-react'
import { getJugadorById } from '@/lib/queries/jugadores'
import { getPerfilEstadisticasJugador } from '@/lib/queries/estadisticas'
import {
  getChampionCenteredUrl,
  getChampionIconUrl,
  getChampionSplashUrl,
} from '@/lib/ddragon'

export const dynamic = 'force-dynamic'

const ROLE_MAP: Record<string, string> = {
  TOP: 'TOP',
  JUNGLE: 'JG',
  JGL: 'JG',
  MID: 'MID',
  MIDDLE: 'MID',
  ADC: 'ADC',
  BOT: 'ADC',
  BOTTOM: 'ADC',
  SUPPORT: 'SUP',
  SUPP: 'SUP',
}

export default async function PerfilJugadorPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const jugador = await getJugadorById(id)
  if (!jugador) notFound()

  const { resumen, topChampions, historial } = await getPerfilEstadisticasJugador(id)

  const kills = resumen.total_kills
  const deaths = resumen.total_deaths
  const assists = resumen.total_assists
  const games = resumen.partidas_jugadas
  const wins = resumen.victorias

  const kdaRatio = deaths === 0 ? String(kills + assists) : ((kills + assists) / deaths).toFixed(2)
  const winrate = games > 0 ? Math.round((wins / games) * 100) : 0
  const avgCs = games > 0 ? resumen.avg_cs.toFixed(1) : '0'
  const avgDmg = games > 0 ? (resumen.avg_dmg / 1000).toFixed(1) : '0'

  const mainChamp = topChampions[0]?.champion_name || 'Aatrox'
  const rawRol = (jugador.rol_juego || 'FILL').toUpperCase()
  const displayRol = ROLE_MAP[rawRol] || rawRol

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-10">
      <div className="relative w-full h-72 md:h-80 rounded-2xl overflow-hidden border border-brand-border shadow-2xl group">
        <img
          src={getChampionSplashUrl(mainChamp)}
          alt={mainChamp}
          className="absolute inset-0 w-full h-full object-cover object-top opacity-40 group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-surface via-brand-surface/75 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-surface via-transparent to-transparent" />

        <div className="relative z-10 h-full flex flex-col justify-end p-6 md:p-12">
          <h1 className="text-4xl md:text-6xl font-black text-brand-cream-bright italic uppercase tracking-tighter leading-none">
            {jugador.nombre_invocador}
          </h1>
          <div className="flex flex-wrap items-center gap-3 mt-3">
            {jugador.equipo ? (
              <Link
                href={`/equipos/${jugador.equipo.id}`}
                className="text-lg md:text-2xl text-brand-cream font-bold uppercase tracking-widest hover:text-brand-cream-bright hover:underline"
              >
                {jugador.equipo.nombre}
              </Link>
            ) : (
              <span className="text-brand-cream-muted font-bold uppercase tracking-widest">
                Agente Libre
              </span>
            )}
            <span className="px-3 py-0.5 rounded bg-brand-cream text-brand-surface-alt text-xs font-black uppercase tracking-widest">
              {displayRol}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-5">
          <div className="bg-brand-surface border border-brand-border p-6 rounded-xl">
            <div className="text-brand-cream-muted text-xs font-bold uppercase tracking-widest mb-1">
              KDA Ratio
            </div>
            <div className="text-5xl font-black text-brand-cream-bright italic tracking-tighter">
              {kdaRatio}
            </div>
            <div className="text-sm font-mono mt-2">
              <span className="text-emerald-300">{kills}</span> /{' '}
              <span className="text-brand-cream-bright">{deaths}</span> /{' '}
              <span className="text-amber-200">{assists}</span>
            </div>
          </div>

          <div className="bg-brand-surface border border-brand-border p-6 rounded-xl">
            <div className="text-brand-cream-muted text-xs font-bold uppercase tracking-widest mb-1">
              Winrate
            </div>
            <div
              className={`text-5xl font-black italic tracking-tighter ${
                winrate >= 50 ? 'text-emerald-300' : 'text-brand-cream-bright'
              }`}
            >
              {winrate}%
            </div>
            <div className="text-sm text-brand-cream-muted font-mono mt-2">
              {wins}W - {games - wins}L ({games} Partidas)
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-brand-surface border border-brand-border p-4 rounded-xl">
              <div className="text-brand-cream-muted text-[10px] font-bold uppercase tracking-widest">
                CS / Min
              </div>
              <div className="text-2xl font-black text-brand-cream-bright">{avgCs}</div>
            </div>
            <div className="bg-brand-surface border border-brand-border p-4 rounded-xl">
              <div className="text-brand-cream-muted text-[10px] font-bold uppercase tracking-widest">
                Dmg / Min
              </div>
              <div className="text-2xl font-black text-brand-cream-bright">{avgDmg}k</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <section>
            <h3 className="text-xl text-brand-cream-bright font-black italic uppercase tracking-widest border-b border-brand-border pb-2 mb-4">
              Top Campeones
            </h3>

            {topChampions.length > 0 ? (
              <div className="grid gap-3">
                {topChampions.map((champ) => {
                  const wr =
                    champ.partidas > 0
                      ? Math.round((champ.victorias / champ.partidas) * 100)
                      : 0
                  const kda =
                    champ.total_deaths === 0
                      ? String(champ.total_kills + champ.total_assists)
                      : (
                          (champ.total_kills + champ.total_assists) /
                          champ.total_deaths
                        ).toFixed(2)
                  return (
                    <div
                      key={champ.champion_name}
                      className="relative h-20 w-full rounded-xl overflow-hidden border border-brand-border bg-brand-surface"
                    >
                      <img
                        src={getChampionCenteredUrl(champ.champion_name)}
                        alt={champ.champion_name}
                        className="absolute left-0 top-0 bottom-0 w-64 h-full object-cover opacity-45"
                        style={{
                          maskImage:
                            'linear-gradient(to right, black 35%, transparent 100%)',
                          WebkitMaskImage:
                            'linear-gradient(to right, black 35%, transparent 100%)',
                        }}
                      />
                      <div className="relative z-10 h-full flex items-center justify-between px-6 pl-28 md:pl-44">
                        <div>
                          <div className="text-xl font-black text-brand-cream-bright italic uppercase">
                            {champ.champion_name}
                          </div>
                          <div className="text-xs text-brand-cream-muted font-bold">
                            {champ.partidas} Partidas
                          </div>
                        </div>
                        <div className="flex items-center gap-6 text-right">
                          <div>
                            <div
                              className={`text-lg font-bold ${
                                wr >= 50 ? 'text-emerald-300' : 'text-brand-cream-muted'
                              }`}
                            >
                              {wr}%
                            </div>
                            <div className="text-[10px] text-brand-cream-muted uppercase font-bold">
                              Winrate
                            </div>
                          </div>
                          <div>
                            <div className="text-lg font-bold text-brand-cream-bright">
                              {kda}
                            </div>
                            <div className="text-[10px] text-brand-cream-muted uppercase font-bold">
                              KDA
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-brand-cream-muted italic p-6 text-center bg-brand-surface rounded-xl border border-brand-border">
                Sin datos de campeones aún.
              </div>
            )}
          </section>

          <section>
            <h3 className="text-xl text-brand-cream-bright font-black italic uppercase tracking-widest border-b border-brand-border pb-2 mb-4">
              Historial Reciente
            </h3>

            {historial.length > 0 ? (
              <div className="space-y-2.5">
                {historial.slice(0, 8).map((stat) => (
                  <Link
                    key={`${stat.partida_id}-${stat.champion_name}`}
                    href={`/partida/${stat.partida_id}`}
                    className={`flex items-center justify-between bg-brand-surface border-l-4 ${
                      stat.win ? 'border-l-emerald-400' : 'border-l-brand-cream/40'
                    } border-y border-r border-brand-border p-3.5 rounded-r-xl hover:bg-brand-surface-alt transition group`}
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={getChampionIconUrl(stat.champion_name)}
                        alt={stat.champion_name}
                        className="w-10 h-10 rounded border border-brand-border"
                      />
                      <div>
                        <div
                          className={`font-bold text-sm ${
                            stat.win ? 'text-emerald-300' : 'text-brand-cream-bright'
                          }`}
                        >
                          {stat.win ? 'Victoria' : 'Derrota'}
                        </div>
                        <div className="text-xs text-brand-cream-muted font-bold uppercase">
                          {stat.champion_name} · {stat.rol}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-5">
                      <div className="text-right">
                        <div className="font-mono font-bold text-brand-cream-bright">
                          {stat.kills}/{stat.deaths}/{stat.assists}
                        </div>
                        <div className="text-[10px] text-brand-cream-muted uppercase font-bold">
                          KDA
                        </div>
                      </div>
                      <div className="hidden md:block text-right w-16">
                        <div className="font-bold text-brand-cream">{stat.cs_min}</div>
                        <div className="text-[10px] text-brand-cream-muted uppercase font-bold">
                          CS/m
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-brand-cream-muted group-hover:text-brand-cream-bright" />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-brand-cream-muted italic p-6 text-center bg-brand-surface rounded-xl border border-brand-border">
                No hay partidas registradas.
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
