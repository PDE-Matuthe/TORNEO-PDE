import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Play } from 'lucide-react'
import { getPartidaById } from '@/lib/queries/partidas'
import { getEstadisticasByPartida } from '@/lib/queries/estadisticas'
import { getChampionCenteredUrl } from '@/lib/ddragon'
import { formatDuracionMinutos } from '@/lib/format'

export const dynamic = 'force-dynamic'

const ROLE_ORDER: Record<string, number> = {
  TOP: 1,
  JUNGLE: 2,
  JGL: 2,
  MID: 3,
  MIDDLE: 3,
  ADC: 4,
  BOT: 4,
  BOTTOM: 4,
  SUPPORT: 5,
  SUPP: 5,
}

export default async function PartidaDetallePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const partida = await getPartidaById(id)
  if (!partida) notFound()

  const stats = await getEstadisticasByPartida(id)

  const esAzulGanador = Boolean(
    partida.ganador_id && partida.ganador_id === partida.equipo_azul_id
  )
  const esRojoGanador = Boolean(
    partida.ganador_id && partida.ganador_id === partida.equipo_rojo_id
  )

  const sortStats = (a: (typeof stats)[number], b: (typeof stats)[number]) =>
    (ROLE_ORDER[a.rol.toUpperCase()] ?? 99) - (ROLE_ORDER[b.rol.toUpperCase()] ?? 99)

  const statsAzul = stats
    .filter((s) => s.equipo_id === partida.equipo_azul_id)
    .sort(sortStats)
  const statsRojo = stats
    .filter((s) => s.equipo_id === partida.equipo_rojo_id)
    .sort(sortStats)

  const renderStatRow = (s: (typeof stats)[number], side: 'azul' | 'rojo') => {
    const kdaRaw = (s.kills + s.assists) / Math.max(1, s.deaths)
    const kdaText =
      s.deaths === 0 && s.kills + s.assists > 0 ? 'Perfect' : kdaRaw.toFixed(2)

    return (
      <Link
        key={s.id}
        href={`/jugador/${s.jugador_id}`}
        className={`relative h-20 w-full rounded-xl overflow-hidden group border border-brand-border bg-brand-surface block transition-all ${
          side === 'azul' ? 'hover:border-sky-400' : 'hover:border-brand-cream'
        }`}
      >
        <div
          className={`absolute top-0 bottom-0 w-72 z-0 ${
            side === 'azul' ? 'right-0' : 'left-0'
          }`}
        >
          <img
            src={getChampionCenteredUrl(s.champion_name)}
            alt={s.champion_name}
            className="w-full h-full object-cover opacity-45 group-hover:opacity-75 transition-opacity"
            style={{
              maskImage:
                side === 'azul'
                  ? 'linear-gradient(to left, black 35%, transparent 100%)'
                  : 'linear-gradient(to right, black 35%, transparent 100%)',
              WebkitMaskImage:
                side === 'azul'
                  ? 'linear-gradient(to left, black 35%, transparent 100%)'
                  : 'linear-gradient(to right, black 35%, transparent 100%)',
            }}
          />
        </div>

        <div
          className={`relative z-10 h-full flex items-center px-4 gap-4 ${
            side === 'rojo' ? 'flex-row-reverse' : ''
          }`}
        >
          <div
            className={`w-36 flex flex-col justify-center shrink-0 ${
              side === 'rojo' ? 'text-right' : 'text-left'
            }`}
          >
            <span
              className={`text-[10px] font-black uppercase tracking-widest ${
                side === 'azul' ? 'text-sky-300' : 'text-brand-cream-bright'
              }`}
            >
              {s.rol}
            </span>
            <span className="text-brand-cream-bright font-bold text-sm truncate">
              {s.jugador?.nombre_invocador || 'Jugador'}
            </span>
            <span className="text-[10px] text-brand-cream-muted uppercase font-bold">
              {s.champion_name}
            </span>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="font-mono font-black text-xl text-brand-cream-bright tracking-wider">
              {s.kills}/<span className="text-brand-cream-muted">{s.deaths}</span>/{s.assists}
            </div>
            <div className="text-[10px] font-bold uppercase text-brand-cream-muted tracking-widest">
              {kdaText} KDA
            </div>
          </div>

          <div
            className={`w-24 shrink-0 ${
              side === 'azul' ? 'text-right' : 'text-left'
            }`}
          >
            <div className="text-xs font-black text-brand-cream-bright">
              {s.cs_min} <span className="text-brand-cream-muted text-[10px]">CS/m</span>
            </div>
            <div className="text-xs font-black text-brand-cream-bright mt-1">
              {(Number(s.dmg_min) / 1000).toFixed(1)}k{' '}
              <span className="text-brand-cream-muted text-[10px]">DMG/m</span>
            </div>
          </div>
        </div>
      </Link>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      <div className="bg-brand-surface border border-brand-border rounded-2xl py-8 px-6 shadow-2xl">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div
            className={`flex-1 flex flex-col md:flex-row items-center gap-5 text-center md:text-left ${
              partida.ganador_id && !esAzulGanador ? 'grayscale opacity-60' : ''
            }`}
          >
            <img
              src={partida.equipo_azul?.logo_url || '/images/default-team.svg'}
              alt={partida.equipo_azul?.nombre || 'Azul'}
              className="w-20 h-20 md:w-24 md:h-24 object-contain"
            />
            <div>
              <h1 className="text-3xl md:text-4xl font-black text-brand-cream-bright italic uppercase tracking-tighter">
                {partida.equipo_azul?.nombre || 'Por definir'}
              </h1>
              {esAzulGanador && (
                <div className="text-emerald-300 font-black uppercase tracking-[0.25em] text-xs mt-1">
                  Victoria
                </div>
              )}
            </div>
          </div>

          <div className="px-6 flex flex-col items-center justify-center shrink-0">
            <div className="text-brand-cream-muted font-bold text-xs uppercase tracking-widest mb-1">
              {partida.fase_torneo}
            </div>
            <div className="text-4xl font-black text-brand-cream italic">VS</div>
            <div className="text-brand-cream-muted font-mono text-xs mt-1">
              {formatDuracionMinutos(partida.duracion_segundos)}
            </div>
          </div>

          <div
            className={`flex-1 flex flex-col-reverse md:flex-row items-center justify-end gap-5 text-center md:text-right ${
              partida.ganador_id && !esRojoGanador ? 'grayscale opacity-60' : ''
            }`}
          >
            <div>
              <h1 className="text-3xl md:text-4xl font-black text-brand-cream-bright italic uppercase tracking-tighter">
                {partida.equipo_rojo?.nombre || 'Por definir'}
              </h1>
              {esRojoGanador && (
                <div className="text-emerald-300 font-black uppercase tracking-[0.25em] text-xs mt-1">
                  Victoria
                </div>
              )}
            </div>
            <img
              src={partida.equipo_rojo?.logo_url || '/images/default-team.svg'}
              alt={partida.equipo_rojo?.nombre || 'Rojo'}
              className="w-20 h-20 md:w-24 md:h-24 object-contain"
            />
          </div>
        </div>
      </div>

      {stats.length > 0 ? (
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1 space-y-3">
            <div className="flex items-center justify-between px-2 py-2 border-b-2 border-sky-400 mb-2">
              <span className="text-sky-300 font-black uppercase italic text-lg">
                {partida.equipo_azul?.nombre || 'Equipo Azul'}
              </span>
              <span className="text-2xl font-black text-brand-cream-bright">
                {partida.azul_kills ?? 0}
              </span>
            </div>
            {statsAzul.map((s) => renderStatRow(s, 'azul'))}
          </div>

          <div className="flex-1 space-y-3">
            <div className="flex items-center justify-between px-2 py-2 border-b-2 border-brand-cream/70 mb-2">
              <span className="text-2xl font-black text-brand-cream-bright">
                {partida.rojo_kills ?? 0}
              </span>
              <span className="text-brand-cream-bright font-black uppercase italic text-lg">
                {partida.equipo_rojo?.nombre || 'Equipo Rojo'}
              </span>
            </div>
            {statsRojo.map((s) => renderStatRow(s, 'rojo'))}
          </div>
        </div>
      ) : (
        <div className="text-center py-14 bg-brand-surface border border-brand-border border-dashed rounded-xl text-brand-cream-muted">
          Aún no se cargaron estadísticas detalladas para esta partida.
        </div>
      )}

      <div className="flex flex-col items-center gap-4 pt-4">
        {partida.vod_url && (
          <a
            href={partida.vod_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt font-black py-3 px-8 rounded-lg uppercase tracking-widest text-xs transition"
          >
            <Play className="w-4 h-4" /> Ver Repetición (VOD)
          </a>
        )}
        <Link
          href="/calendario"
          className="text-brand-cream-muted hover:text-brand-cream-bright font-bold uppercase tracking-widest text-xs"
        >
          Volver al Calendario
        </Link>
      </div>
    </div>
  )
}
