'use client'

import { useMemo, useState } from 'react'
import {
  ArrowDown,
  Award,
  Check,
  Copy,
  Eye,
  Flame,
  Play,
  Search,
  Sparkles,
  Trophy,
  Video,
} from 'lucide-react'
import {
  CLIP_CATEGORIES,
  CLIP_CONTEST_CONFIG,
  CLIP_PLATFORMS,
  CLIP_RULES_PLACEHOLDERS,
  formatViewsAR,
  type ClipCategory,
  type ClipPlatform,
  type ClipStatus,
  type ViralClip,
} from '@/lib/clips-data'

interface ClipsContestSectionProps {
  clips: ViralClip[]
}

function statusStyle(status: ClipStatus): string {
  if (status === 'Ganador') {
    return 'bg-amber-400 text-black border-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.45)]'
  }
  if (status === 'Récord actual') {
    return 'bg-brand-cream text-brand-surface-alt border-brand-cream-bright shadow-[0_0_16px_rgba(245,240,235,0.3)]'
  }
  return 'bg-emerald-950/85 text-emerald-200 border-emerald-400/50'
}

export function ClipsContestSection({ clips }: ClipsContestSectionProps) {
  const [platform, setPlatform] = useState<'Todos' | ClipPlatform>('Todos')
  const [category, setCategory] = useState<'Todas' | ClipCategory>('Todas')
  const [query, setQuery] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const recordClip = useMemo(() => {
    if (clips.length === 0) return null
    return [...clips].sort((a, b) => b.vistasReportadas - a.vistasReportadas)[0]
  }, [clips])

  const recordPct = recordClip
    ? Math.min(100, Math.round((recordClip.vistasReportadas / CLIP_CONTEST_CONFIG.metaVistas) * 100))
    : 0

  const filteredClips = useMemo(() => {
    const q = query.trim().toLowerCase()
    return clips
      .filter((clip) => {
        if (platform !== 'Todos' && clip.plataforma !== platform) return false
        if (category !== 'Todas' && clip.categoria !== category) return false
        if (!q) return true
        return (
          clip.titulo.toLowerCase().includes(q) ||
          clip.creadorHandle.toLowerCase().includes(q)
        )
      })
      .sort((a, b) => b.vistasReportadas - a.vistasReportadas)
  }, [clips, platform, category, query])

  const handleCopyLink = async (clip: ViralClip) => {
    try {
      await navigator.clipboard.writeText(clip.url)
      setCopiedId(clip.id)
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === clip.id ? null : cur))
      }, 2200)
    } catch {
      // Fallback silencioso si el navegador bloquea el portapapeles
    }
  }

  return (
    <section
      id="concurso-clips"
      className="relative overflow-hidden bg-[#050203] border-b border-brand-border/80"
    >
      {/* Fondo atmosférico de alto impacto */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(168,26,30,0.48) 0%, rgba(90,14,15,0.22) 48%, rgba(5,2,3,0.98) 85%)',
          }}
        />
        <div className="absolute inset-0 bg-grid-pde opacity-45" />
      </div>

      {/* 1. BLOQUE PRINCIPAL GIGANTESCO */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-14 sm:pb-16 space-y-12">
        <div className="relative bg-[#110809]/85 backdrop-blur-2xl border-2 border-brand-cream/40 clip-slash p-7 sm:p-12 lg:p-16 shadow-[0_32px_90px_rgba(0,0,0,0.85)] overflow-hidden">
          {/* Esquinas técnicas broadcast */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 w-7 h-7 border-t-4 border-l-4 border-brand-cream"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 w-7 h-7 border-b-4 border-r-4 border-brand-cream"
          />

          {/* Tipografía fantasma de fondo */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute -right-8 -top-6 font-display text-[130px] sm:text-[210px] leading-none text-brand-cream/[0.045] tracking-tighter"
          >
            $100K
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            <div className="lg:col-span-8 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-brand-cream text-brand-surface-alt text-[11px] font-mono font-black uppercase tracking-[0.22em] clip-slash-sm shadow-lg">
                  <Flame className="w-3.5 h-3.5 text-red-700" />
                  <span>CONCURSO VIRAL // COPA PDE</span>
                </span>

                <span className="inline-flex items-center gap-2 px-3 py-1 bg-amber-950/75 border border-amber-400/50 text-amber-200 text-[10px] font-mono font-bold uppercase tracking-[0.18em] rounded">
                  <Sparkles className="w-3 h-3" />
                  <span>{CLIP_CONTEST_CONFIG.notaReglamento}</span>
                </span>
              </div>

              <h2 className="font-display text-5xl sm:text-7xl lg:text-[84px] uppercase tracking-tight leading-[0.88] text-brand-cream-bright drop-shadow-[0_10px_30px_rgba(0,0,0,0.85)]">
                ¡GANÁ <span className="text-outline-cream">$100.000</span> CON UN CLIP!
              </h2>

              <p className="text-base sm:text-lg lg:text-xl text-brand-cream/95 max-w-3xl leading-relaxed border-l-4 border-brand-cream pl-4 sm:pl-5">
                Subí un <strong>TikTok</strong>, <strong>Short</strong> o <strong>Reel</strong>{' '}
                sobre la Copa PDE, un clip gracioso o algo importante del evento. Si llegás a{' '}
                <strong className="text-brand-cream-bright">150.000 visualizaciones</strong>,
                te llevás <strong className="text-brand-cream-bright">$100.000</strong>.
              </p>

              <div className="inline-flex flex-wrap items-center gap-2.5 bg-red-950/70 border border-red-400/55 px-4 py-2.5 clip-slash-sm text-xs sm:text-sm font-mono font-bold uppercase tracking-wider text-red-100">
                <Trophy className="w-4 h-4 text-amber-300 shrink-0" />
                <span>
                  Hay <strong className="text-white underline decoration-amber-300 underline-offset-4">UN SOLO PREMIO</strong>{' '}
                  y se lo lleva el <strong className="text-white underline decoration-amber-300 underline-offset-4">PRIMERO</strong>{' '}
                  que llegue a la meta.
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#bases-clips"
                  className="group pde-shimmer-card bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt font-black uppercase tracking-[0.2em] text-xs sm:text-sm px-8 py-4 clip-slash-sm inline-flex items-center gap-2.5 shadow-[0_0_32px_rgba(245,240,235,0.28)] hover:-translate-y-0.5 transition-all"
                >
                  <span>Ver bases y condiciones</span>
                  <ArrowDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
                </a>

                <a
                  href="#muro-clips"
                  className="bg-black/55 hover:bg-white/10 border border-brand-cream/35 text-brand-cream-bright font-mono font-bold uppercase tracking-[0.18em] text-xs px-6 py-4 clip-slash-sm inline-flex items-center gap-2 transition-colors"
                >
                  <Video className="w-4 h-4 text-brand-cream" />
                  <span>Explorar muro de clips ({clips.length})</span>
                </a>
              </div>
            </div>

            {/* Columna derecha: Carrera en vivo hacia 150.000 vistas */}
            <div className="lg:col-span-4 bg-black/55 border border-white/15 clip-slash p-6 space-y-5">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.22em]">
                <span className="inline-flex items-center gap-1.5 text-brand-cream font-bold">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  CARRERA EN VIVO
                </span>
                <span className="text-brand-cream-muted">META: 150K</span>
              </div>

              <div className="space-y-1">
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-brand-cream-muted">
                  Récord actual reportado
                </div>
                <div className="font-display text-4xl sm:text-5xl text-brand-cream-bright leading-none">
                  {recordClip ? formatViewsAR(recordClip.vistasReportadas) : '0'}
                  <span className="text-lg font-mono text-brand-cream-muted ml-2">vistas</span>
                </div>
                {recordClip && (
                  <p className="text-xs font-mono text-emerald-300 truncate">
                    {recordClip.creadorHandle} · {recordClip.plataforma}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="h-2.5 w-full bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#8f1418] via-red-500 to-brand-cream shadow-[0_0_16px_rgba(245,240,235,0.55)] transition-all duration-500"
                    style={{ width: `${Math.max(recordClip ? 4 : 0, recordPct)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-brand-cream-muted">
                  <span>{recordPct}% completado</span>
                  <span>150.000 vistas</span>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-brand-cream-muted">
                <span>Premio único</span>
                <span className="text-brand-cream-bright font-black text-sm">
                  {CLIP_CONTEST_CONFIG.premioLabel}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. MURO / GRILLA DE CLIPS APROBADOS */}
        <div id="muro-clips" className="scroll-mt-24 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.26em] text-brand-cream-muted">
                ACTIVIDAD EN VIVO // MOCK PLACEHOLDER
              </span>
              <h3 className="font-display text-3xl sm:text-5xl uppercase tracking-tight text-brand-cream-bright leading-none mt-1">
                Muro de Clips Aprobados
              </h3>
            </div>

            {/* Buscador rápido */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-brand-cream-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por creador o título..."
                className="w-full bg-black/60 border border-white/15 focus:border-brand-cream rounded pl-10 pr-4 py-2.5 text-sm text-brand-cream-bright placeholder:text-brand-cream-muted/45 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Filtros por plataforma y categoría */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-brand-cream-muted mr-1">
                Plataforma:
              </span>
              {CLIP_PLATFORMS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPlatform(p)}
                  className={`px-3.5 py-1.5 clip-slash-sm text-xs font-mono font-bold uppercase tracking-wider border transition-all ${
                    platform === p
                      ? 'bg-brand-cream text-brand-surface-alt border-brand-cream'
                      : 'bg-black/50 text-brand-cream-muted border-white/15 hover:text-brand-cream-bright hover:border-white/30'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-brand-cream-muted mr-1">
                Categoría:
              </span>
              {CLIP_CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`px-3.5 py-1.5 rounded text-xs font-mono font-bold uppercase tracking-wider border transition-all ${
                    category === c
                      ? 'bg-red-700 text-white border-red-400'
                      : 'bg-black/50 text-brand-cream-muted border-white/15 hover:text-brand-cream-bright hover:border-white/30'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Grilla de clips o estado vacío */}
          {filteredClips.length === 0 ? (
            <div className="bg-[#110809]/80 border border-dashed border-brand-cream/30 clip-slash p-12 text-center space-y-3">
              <Video className="w-10 h-10 text-brand-cream-muted/70 mx-auto" />
              <p className="font-display text-2xl sm:text-3xl uppercase text-brand-cream-bright">
                Todavía no hay clips aprobados; sé el primero en mandar el tuyo
              </p>
              <p className="text-xs font-mono text-brand-cream-muted">
                {clips.length > 0
                  ? 'Probá cambiando los filtros de plataforma, categoría o la búsqueda.'
                  : 'Los clips aprobados por el staff aparecerán en este muro automáticamente.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredClips.map((clip) => (
                <article
                  key={clip.id}
                  className="group bg-[#110809]/90 border border-white/15 hover:border-brand-cream/55 clip-slash overflow-hidden flex flex-col justify-between transition-all duration-300"
                >
                  {/* Preview / Embed */}
                  <div className="relative aspect-[16/10] bg-black overflow-hidden border-b border-white/10">
                    {clip.embedUrl ? (
                      <iframe
                        src={clip.embedUrl}
                        title={clip.titulo}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : (
                      <>
                        {clip.thumbnailUrl && (
                          <img
                            src={clip.thumbnailUrl}
                            alt={clip.titulo}
                            className="w-full h-full object-cover opacity-65 group-hover:opacity-85 group-hover:scale-105 transition-all duration-500"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#110809] via-black/35 to-transparent" />
                        <a
                          href={clip.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Abrir clip: ${clip.titulo}`}
                          className="absolute inset-0 flex items-center justify-center"
                        >
                          <span className="w-12 h-12 rounded-full bg-brand-cream/90 text-brand-surface-alt flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                            <Play className="w-5 h-5 fill-current ml-0.5" />
                          </span>
                        </a>
                      </>
                    )}

                    {/* Badges sobre preview */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                      <span
                        className={`px-2.5 py-0.5 rounded border text-[10px] font-mono font-black uppercase tracking-wider inline-flex items-center gap-1 ${statusStyle(
                          clip.estado
                        )}`}
                      >
                        {clip.estado === 'Ganador' && <Trophy className="w-3 h-3" />}
                        {clip.estado === 'Récord actual' && <Award className="w-3 h-3" />}
                        {clip.estado}
                      </span>

                      <span className="px-2 py-0.5 rounded bg-black/75 border border-white/15 text-[10px] font-mono font-bold uppercase text-brand-cream">
                        {clip.plataforma}
                      </span>
                    </div>
                  </div>

                  {/* Información y acciones */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                        <span className="text-brand-cream font-bold truncate">
                          {clip.creadorHandle}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white/[0.06] border border-white/10 text-brand-cream-muted text-[10px] uppercase shrink-0">
                          {clip.categoria}
                        </span>
                      </div>

                      <h4 className="font-bold text-brand-cream-bright leading-snug line-clamp-2">
                        {clip.titulo}
                      </h4>
                    </div>

                    <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                      <div className="inline-flex items-center gap-1.5 text-xs font-mono text-brand-cream">
                        <Eye className="w-3.5 h-3.5 text-brand-cream-muted" />
                        <span className="font-black text-brand-cream-bright">
                          {formatViewsAR(clip.vistasReportadas)}
                        </span>
                        <span className="text-brand-cream-muted text-[10px]">vistas</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopyLink(clip)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-black/55 hover:bg-white/10 border border-white/15 hover:border-brand-cream/40 text-[10px] font-mono font-bold uppercase tracking-wider text-brand-cream transition-colors"
                      >
                        {copiedId === clip.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-300">Copiado</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copiar link</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* 3. CONTENEDOR PREPARADO PARA BASES Y CONDICIONES */}
        <div
          id="bases-clips"
          className="scroll-mt-24 bg-[#110809]/85 border border-brand-cream/25 clip-slash p-6 sm:p-9 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.24em] text-amber-300">
                REGLAMENTO OFICIAL // {CLIP_CONTEST_CONFIG.notaReglamento.toUpperCase()}
              </span>
              <h3 className="font-display text-3xl sm:text-4xl uppercase text-brand-cream-bright leading-none mt-1">
                Bases y Condiciones del Concurso
              </h3>
            </div>

            <span className="px-3 py-1 rounded border border-amber-400/45 bg-amber-950/60 text-amber-200 text-[10px] font-mono font-bold uppercase tracking-wider shrink-0">
              Borrador — Pendiente de completar
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CLIP_RULES_PLACEHOLDERS.map((rule) => (
              <div
                key={rule.code}
                className="p-4 rounded-lg bg-black/45 border border-white/10 space-y-1.5"
              >
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-brand-cream">
                  [{rule.code}] {rule.titulo}
                </div>
                <p className="text-xs text-brand-cream-muted leading-relaxed">
                  {rule.detalle}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
