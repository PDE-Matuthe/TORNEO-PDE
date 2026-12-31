import Link from 'next/link'
import { ArrowRight, Calendar, Crown, GitFork, Radio, Users } from 'lucide-react'
import { isDatabaseConfigured } from '@/lib/env'
import { getGlobalCounts, getTorneoActivo } from '@/lib/queries/torneos'
import { getPartidasByTorneo } from '@/lib/queries/partidas'
import { getLatestYoutubeVideos } from '@/lib/services/youtube'
import { formatHoraAR, getFechaKeyAR } from '@/lib/format'
import { SetupNotice } from '@/components/SetupNotice'
import { TrophyScrollHero } from '@/components/home/TrophyScrollHero'
import { TiltCard3D } from '@/components/home/TiltCard3D'
import { RevealOnScroll } from '@/components/home/RevealOnScroll'
import { AnimatedStatsBar } from '@/components/home/AnimatedStatsBar'
import { ClipsContestSection } from '@/components/home/ClipsContestSection'
import { MOCK_APPROVED_CLIPS } from '@/lib/clips-data'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const configured = isDatabaseConfigured()
  const [torneoActivo, counts, videosYoutube] = await Promise.all([
    getTorneoActivo(),
    getGlobalCounts(),
    getLatestYoutubeVideos(3),
  ])

  const partidasTorneo = torneoActivo
    ? await getPartidasByTorneo(torneoActivo.id)
    : []

  const hoyKey = getFechaKeyAR(new Date())
  const partidasHoy = partidasTorneo.filter(
    (p) => p.estado === 'EN_VIVO' || getFechaKeyAR(p.fecha_partida) === hoyKey
  )
  const hayEnVivo = partidasHoy.some((p) => p.estado === 'EN_VIVO')

  const proximaRaw =
    partidasHoy.find((p) => p.estado !== 'FINALIZADO') ||
    partidasTorneo.find((p) => p.estado !== 'FINALIZADO')

  const proximaPartida = proximaRaw
    ? {
        id: proximaRaw.id,
        azulNombre: proximaRaw.equipo_azul?.nombre || 'Por definir',
        rojoNombre: proximaRaw.equipo_rojo?.nombre || 'Por definir',
        horaAR: formatHoraAR(proximaRaw.fecha_partida),
        fase: proximaRaw.fase_torneo,
      }
    : null

  return (
    <div className="overflow-x-clip">
      {/* 1. INTRO SCROLLYTELLING 3D: NEGRO PURO ("PDE") -> COPA 3D + COLORES PDE */}
      <TrophyScrollHero
        torneoNombre={torneoActivo?.nombre ?? null}
        partidasHoyCount={partidasHoy.length}
        hayEnVivo={hayEnVivo}
        proximaPartida={proximaPartida}
      />

      {/* 1B. CINTA DE TRANSICIÓN EN VIVO */}
      <div className="bg-brand-obsidian border-y border-brand-border/80 py-3 overflow-hidden relative select-none">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-cream/50 to-transparent animate-glow-line" />
        <div className="animate-marquee items-center gap-10 text-[11px] font-mono font-bold uppercase tracking-[0.28em] text-brand-cream-muted">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-10 shrink-0 pr-10">
              <span className="text-brand-cream-bright">PUNILLA DEERS ESPORTS</span>
              <span className="text-brand-cream/40">◆</span>
              <span>TORNEO OFICIAL</span>
              <span className="text-brand-cream/40">◆</span>
              <span>BO1 ELIMINACIÓN DIRECTA</span>
              <span className="text-brand-cream/40">◆</span>
              <span>16 ESCUADRAS</span>
              <span className="text-brand-cream/40">◆</span>
              <span className="text-brand-cream-bright">MVP COMPETITIVO</span>
              <span className="text-brand-cream/40">◆</span>
            </div>
          ))}
        </div>
      </div>

      {/* 1C. CONCURSO VIRAL DE CLIPS ($100.000) + MURO EN VIVO + BASES */}
      <ClipsContestSection clips={MOCK_APPROVED_CLIPS} />

      {/* 2. PARTIDAS DE HOY (SOBRE OBSIDIANA PROFUNDA) */}
      {partidasHoy.length > 0 && (
        <section className="py-16 md:py-20 bg-brand-obsidian border-b border-brand-border relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
            <RevealOnScroll variant="slash">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-brand-border/60 pb-4">
                <div className="flex items-center gap-3">
                  <Radio className="w-5 h-5 text-brand-red-hover animate-pulse" />
                  <h2 className="font-display text-3xl sm:text-4xl uppercase tracking-tight text-brand-cream-bright">
                    Partidas de Hoy
                  </h2>
                </div>
                <Link
                  href="/calendario"
                  className="text-xs font-mono font-bold uppercase tracking-widest text-brand-cream-muted hover:text-brand-cream-bright inline-flex items-center gap-2"
                >
                  Ver calendario completo <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </RevealOnScroll>

            <div className="grid gap-4">
              {partidasHoy.map((match, idx) => (
                <RevealOnScroll key={match.id} variant="up" delayMs={idx * 90}>
                  <TiltCard3D maxTilt={4}>
                    <Link
                      href={`/partida/${match.id}`}
                      className="group pde-shimmer-card bg-brand-surface-alt hover:bg-brand-surface border border-brand-border hover:border-brand-cream p-5 clip-slash flex flex-col md:flex-row items-center justify-between gap-6 transition-colors block"
                    >
                      <div className="text-center md:text-left min-w-[110px]">
                        <div className="text-2xl font-black text-brand-cream-bright font-mono">
                          {formatHoraAR(match.fecha_partida)}
                        </div>
                        <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-brand-cream-muted">
                          {match.estado === 'EN_VIVO'
                            ? '● EN VIVO'
                            : match.estado === 'FINALIZADO'
                              ? 'Finalizado'
                              : 'Programado'}
                        </div>
                      </div>

                      <div className="flex items-center gap-5 md:gap-10 flex-1 justify-center w-full">
                        <div className="flex items-center gap-3 flex-1 justify-end">
                          <span className="text-brand-cream-bright font-bold text-base md:text-lg hidden sm:block text-right">
                            {match.equipo_azul?.nombre || 'Por definir'}
                          </span>
                          <img
                            src={match.equipo_azul?.logo_url || '/images/default-team.svg'}
                            alt={match.equipo_azul?.nombre || 'Azul'}
                            className="w-12 h-12 object-contain group-hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                        <span className="font-display text-2xl text-brand-cream">VS</span>
                        <div className="flex items-center gap-3 flex-1 justify-start">
                          <img
                            src={match.equipo_rojo?.logo_url || '/images/default-team.svg'}
                            alt={match.equipo_rojo?.nombre || 'Rojo'}
                            className="w-12 h-12 object-contain group-hover:scale-110 transition-transform duration-300"
                          />
                          <span className="text-brand-cream-bright font-bold text-base md:text-lg hidden sm:block text-left">
                            {match.equipo_rojo?.nombre || 'Por definir'}
                          </span>
                        </div>
                      </div>

                      <span className="bg-brand-bg border border-brand-border text-brand-cream text-xs font-mono font-bold px-4 py-1.5 clip-slash-sm uppercase tracking-widest">
                        {match.fase_torneo}
                      </span>
                    </Link>
                  </TiltCard3D>
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. ESTADÍSTICAS ANIMADAS CON INVERSIÓN ROJO <-> CREMA */}
      <section className="py-16 md:py-20 bg-brand-bg bg-grid-pde border-b border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <RevealOnScroll variant="slash">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="text-[11px] font-mono font-bold uppercase tracking-[0.25em] text-brand-cream-muted mb-1">
                  TELEMETRÍA DEL TORNEO
                </div>
                <h2 className="font-display text-3xl sm:text-5xl uppercase tracking-tight text-brand-cream-bright">
                  NÚMEROS DE LA COMPETENCIA
                </h2>
              </div>
            </div>
          </RevealOnScroll>

          <AnimatedStatsBar
            torneos={counts.torneos}
            equipos={counts.equipos}
            jugadores={counts.jugadores}
            partidas={counts.partidas}
          />
        </div>
      </section>

      {/* 4. BENTO GRID 3D ASIMÉTRICO — PORTALES DEL TORNEO */}
      <section
        id="active-tournament"
        className="py-16 md:py-24 bg-brand-surface border-b border-brand-border"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <RevealOnScroll variant="slash">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="inline-block px-3.5 py-1 bg-brand-cream text-brand-surface-alt text-[11px] font-mono font-black tracking-widest uppercase clip-slash-sm mb-4">
                  {torneoActivo ? `● ACTIVO // ${torneoActivo.nombre}` : '● EXPLORAR SECCIONES'}
                </span>
                <h2 className="font-display text-4xl sm:text-6xl uppercase tracking-tight text-brand-cream-bright leading-none">
                  TODO EL TORNEO EN UN LUGAR
                </h2>
              </div>
              <p className="text-brand-cream-muted text-sm max-w-md">
                Navega por cada módulo de competencia: llaves eliminatorias, ranking MVP
                calculado por rendimiento, horarios con anti-spoiler y rosters completos.
              </p>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* 01 - BRACKET (7 cols) */}
            <RevealOnScroll variant="left" delayMs={60} className="lg:col-span-7">
              <TiltCard3D>
                <Link
                  href="/calendario?vista=bracket"
                  className="group pde-shimmer-card relative h-full min-h-[260px] bg-brand-obsidian border border-brand-border hover:border-brand-cream clip-slash p-7 sm:p-9 flex flex-col justify-between overflow-hidden block transition-colors"
                >
                  <img
                    src="https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Aatrox_0.jpg"
                    alt="Bracket Eliminatorio"
                    className="absolute inset-0 w-full h-full object-cover opacity-20 group-hover:opacity-30 group-hover:scale-105 transition-all duration-700 mix-blend-luminosity"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-obsidian via-brand-obsidian/70 to-brand-bg/30" />

                  <div className="relative z-10 flex items-center justify-between">
                    <span className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-brand-cream-muted">
                      01 // FASE ELIMINATORIA
                    </span>
                    <GitFork className="w-7 h-7 text-brand-cream-bright group-hover:rotate-12 transition-transform" />
                  </div>

                  <div className="relative z-10 mt-10">
                    <h3 className="font-display text-4xl sm:text-5xl uppercase text-brand-cream-bright tracking-tight">
                      BRACKET OCTAVOS BO1
                    </h3>
                    <p className="text-brand-cream-muted text-sm mt-2 max-w-md">
                      Sigue el avance automático ronda por ronda desde los 8 cruces iniciales
                      hasta coronar al campeón.
                    </p>
                    <div className="mt-5 inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-brand-cream-bright">
                      <span>Ver llaves</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                    </div>
                  </div>
                </Link>
              </TiltCard3D>
            </RevealOnScroll>

            {/* 02 - RANKING MVP (5 cols) */}
            <RevealOnScroll variant="right" delayMs={140} className="lg:col-span-5">
              <TiltCard3D>
                <Link
                  href="/mvp"
                  className="group pde-shimmer-card relative h-full min-h-[260px] bg-brand-bg border border-brand-border hover:border-brand-cream clip-slash p-7 sm:p-9 flex flex-col justify-between overflow-hidden block transition-colors"
                >
                  <img
                    src="https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Yasuo_0.jpg"
                    alt="Ranking MVP"
                    className="absolute inset-0 w-full h-full object-cover opacity-20 group-hover:opacity-30 group-hover:scale-105 transition-all duration-700 mix-blend-luminosity"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-surface-alt via-brand-bg/75 to-transparent" />

                  <div className="relative z-10 flex items-center justify-between">
                    <span className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-brand-cream-muted">
                      02 // RENDIMIENTO
                    </span>
                    <Crown className="w-7 h-7 text-brand-cream-bright group-hover:-translate-y-1 transition-transform" />
                  </div>

                  <div className="relative z-10 mt-10">
                    <h3 className="font-display text-4xl sm:text-5xl uppercase text-brand-cream-bright tracking-tight">
                      RANKING MVP
                    </h3>
                    <p className="text-brand-cream-muted text-sm mt-2">
                      Podio oficial ponderado por KDA, victorias y farm por minuto.
                    </p>
                    <div className="mt-5 inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-brand-cream-bright">
                      <span>Explorar Top Players</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                    </div>
                  </div>
                </Link>
              </TiltCard3D>
            </RevealOnScroll>

            {/* 03 - CALENDARIO (5 cols) */}
            <RevealOnScroll variant="left" delayMs={200} className="lg:col-span-5">
              <TiltCard3D>
                <Link
                  href="/calendario"
                  className="group pde-shimmer-card relative h-full min-h-[240px] bg-brand-surface-alt border border-brand-border hover:border-brand-cream clip-slash p-7 sm:p-9 flex flex-col justify-between overflow-hidden block transition-colors"
                >
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-brand-cream-muted">
                      03 // CRONOGRAMA
                    </span>
                    <Calendar className="w-7 h-7 text-brand-cream-bright group-hover:scale-110 transition-transform" />
                  </div>

                  <div className="relative z-10 mt-8">
                    <h3 className="font-display text-4xl uppercase text-brand-cream-bright tracking-tight">
                      CALENDARIO & VODS
                    </h3>
                    <p className="text-brand-cream-muted text-sm mt-2">
                      Horarios de Argentina, enlaces directos al stream en vivo y resultados
                      pasados con botón anti-spoiler.
                    </p>
                    <div className="mt-5 inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-brand-cream-bright">
                      <span>Ver fechas</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                    </div>
                  </div>
                </Link>
              </TiltCard3D>
            </RevealOnScroll>

            {/* 04 - EQUIPOS (7 cols) */}
            <RevealOnScroll variant="right" delayMs={280} className="lg:col-span-7">
              <TiltCard3D>
                <Link
                  href="/equipos"
                  className="group pde-shimmer-card relative h-full min-h-[240px] bg-brand-obsidian border border-brand-border hover:border-brand-cream clip-slash p-7 sm:p-9 flex flex-col justify-between overflow-hidden block transition-colors"
                >
                  <img
                    src="https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Darius_0.jpg"
                    alt="Equipos y Rosters"
                    className="absolute inset-0 w-full h-full object-cover opacity-20 group-hover:opacity-30 group-hover:scale-105 transition-all duration-700 mix-blend-luminosity"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-brand-obsidian via-brand-obsidian/80 to-brand-bg/30" />

                  <div className="relative z-10 flex items-center justify-between">
                    <span className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-brand-cream-muted">
                      04 // ESCUADRAS PARTICIPANTES
                    </span>
                    <Users className="w-7 h-7 text-brand-cream-bright group-hover:scale-110 transition-transform" />
                  </div>

                  <div className="relative z-10 mt-8">
                    <h3 className="font-display text-4xl sm:text-5xl uppercase text-brand-cream-bright tracking-tight">
                      EQUIPOS & ROSTERS
                    </h3>
                    <p className="text-brand-cream-muted text-sm mt-2 max-w-lg">
                      Conoce a las 16 escuadras, sus titulares por línea (TOP, JGL, MID, ADC,
                      SUP), reservas, staff técnico y perfiles estadísticos individuales.
                    </p>
                    <div className="mt-5 inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-brand-cream-bright">
                      <span>Ver escuadras</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                    </div>
                  </div>
                </Link>
              </TiltCard3D>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* 5. TRANSMISIÓN // ÚLTIMOS VIDEOS */}
      <section className="py-16 md:py-20 bg-brand-obsidian">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <RevealOnScroll variant="slash">
            <div className="flex items-center justify-between mb-8">
              <div>
                <div className="text-[11px] font-mono font-bold uppercase tracking-[0.25em] text-brand-cream-muted mb-1">
                  ARCHIVO MULTIMEDIA
                </div>
                <h2 className="font-display text-3xl sm:text-5xl text-brand-cream-bright uppercase tracking-tight">
                  Últimos Videos
                </h2>
              </div>
              <a
                href="https://www.youtube.com/@Nachopunto2"
                target="_blank"
                rel="noreferrer"
                className="text-brand-cream-muted hover:text-brand-cream-bright text-xs font-mono font-bold uppercase tracking-widest inline-flex items-center gap-2"
              >
                Ver canal <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </RevealOnScroll>

          {videosYoutube.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {videosYoutube.map((video, idx) => (
                <RevealOnScroll key={video.id} variant="scale" delayMs={idx * 110}>
                  <div className="bg-brand-surface border border-brand-border hover:border-brand-cream hover:-translate-y-1.5 clip-slash p-3 flex flex-col gap-3 transition-all duration-300 h-full">
                    <div className="aspect-video overflow-hidden bg-brand-surface-alt">
                      <iframe
                        className="w-full h-full"
                        src={`https://www.youtube.com/embed/${video.id}`}
                        title={video.titulo}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                    <div className="px-1 pb-1">
                      <h4 className="text-brand-cream-bright text-sm font-bold line-clamp-2">
                        {video.titulo}
                      </h4>
                      <span className="text-brand-cream-muted font-mono text-xs">
                        {video.fecha}
                      </span>
                    </div>
                  </div>
                </RevealOnScroll>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-brand-cream-muted text-sm bg-brand-surface border border-brand-border clip-slash">
              <p>No se pudieron cargar los videos recientes en este momento.</p>
              <a
                href="https://www.youtube.com/@Nachopunto2"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 mt-3 text-brand-cream-bright font-bold uppercase text-xs tracking-widest hover:underline"
              >
                Ir al canal oficial en YouTube <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>
      </section>

      {!configured && <SetupNotice />}
    </div>
  )
}
