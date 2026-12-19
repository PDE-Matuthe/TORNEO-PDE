'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Info, Radio, RefreshCw, Search } from 'lucide-react'
import type { MvpRankingRow } from '@/types/database'

const ROLE_LABELS: Record<string, string> = {
  TOP: 'Top',
  JUNGLE: 'Jungle',
  JGL: 'Jungle',
  MID: 'Mid',
  MIDDLE: 'Mid',
  ADC: 'ADC',
  BOT: 'ADC',
  SUPPORT: 'Support',
  SUPP: 'Support',
  SUP: 'Support',
}

function normalizeRole(role: string | null): string {
  const r = (role || 'FILL').toUpperCase()
  if (r === 'JGL') return 'JUNGLE'
  if (r === 'MIDDLE') return 'MID'
  if (r === 'BOT') return 'ADC'
  if (r === 'SUPP' || r === 'SUP') return 'SUPPORT'
  return r
}

export function MvpClientView({ ranking }: { ranking: MvpRankingRow[] }) {
  const [liveRanking, setLiveRanking] = useState<MvpRankingRow[]>(ranking)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<string | null>(null)
  const [roleFilter, setRoleFilter] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [highlightedId, setHighlightedId] = useState<string | null>(null)

  useEffect(() => {
    setLiveRanking(ranking)
  }, [ranking])

  const fetchLatest = useCallback(async () => {
    setIsRefreshing(true)
    try {
      const res = await fetch('/api/mvp', { cache: 'no-store' })
      if (!res.ok) return
      const json = (await res.json()) as {
        ranking?: MvpRankingRow[]
        updatedAt?: string
      }
      if (Array.isArray(json.ranking)) {
        setLiveRanking(json.ranking)
      }
      if (json.updatedAt) {
        const dt = new Date(json.updatedAt)
        setLastUpdated(
          dt.toLocaleTimeString('es-AR', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })
        )
      }
    } catch {
      // Silenciar errores transitorios de polling en vivo
    } finally {
      setIsRefreshing(false)
    }
  }, [])

  useEffect(() => {
    if (!autoRefresh) return

    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        void fetchLatest()
      }
    }, 15000)

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void fetchLatest()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [autoRefresh, fetchLatest])

  const filtered = useMemo(() => {
    if (roleFilter === 'all') return liveRanking
    return liveRanking.filter((p) => normalizeRole(p.rol_juego) === roleFilter)
  }, [liveRanking, roleFilter])

  const searchMatches = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return []
    return liveRanking.filter((p) => p.nombre_invocador.toLowerCase().includes(q)).slice(0, 8)
  }, [liveRanking, search])

  const podium = filtered.slice(0, 3)
  const rest = filtered.slice(3)

  const podiumOrdered =
    podium.length === 3
      ? [
          { player: podium[1], rank: 2 },
          { player: podium[0], rank: 1 },
          { player: podium[2], rank: 3 },
        ]
      : podium.length === 2
        ? [
            { player: podium[1], rank: 2 },
            { player: podium[0], rank: 1 },
          ]
        : podium.map((player, idx) => ({ player, rank: idx + 1 }))

  function scrollToPlayer(playerId: string) {
    setSearch('')
    setRoleFilter('all')
    setHighlightedId(playerId)
    setTimeout(() => {
      const el = document.getElementById(`mvp-player-${playerId}`)
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 50)
    setTimeout(() => setHighlightedId(null), 2200)
  }

  return (
    <div>
      <div className="sticky top-20 z-30 bg-[#181011]/95 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-xl mb-10 flex flex-col lg:flex-row gap-4 items-center justify-between">
        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-brand-cream-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar jugador..."
            className="w-full pl-9 pr-3 py-2 text-sm text-brand-cream bg-[#120b0c] border border-white/15 rounded-lg placeholder:text-brand-cream-muted/60 focus:outline-none focus:border-brand-cream"
          />

          {search.trim() !== '' && (
            <div className="absolute top-full left-0 w-full mt-2 bg-[#181011] border border-white/15 rounded-lg shadow-2xl max-h-60 overflow-y-auto z-40">
              {searchMatches.length > 0 ? (
                searchMatches.map((p) => {
                  const globalRank = liveRanking.findIndex((x) => x.id === p.id) + 1
                  return (
                    <button
                      type="button"
                      key={p.id}
                      onClick={() => scrollToPlayer(p.id)}
                      className="w-full text-left px-4 py-2.5 hover:bg-white/5 border-b border-white/10 last:border-0 flex justify-between items-center"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={p.equipo_logo || '/images/default-team.svg'}
                          alt={p.equipo_nombre}
                          className="w-7 h-7 object-contain"
                        />
                        <div>
                          <div className="text-sm font-bold text-brand-cream-bright">
                            {p.nombre_invocador}
                          </div>
                          <div className="text-xs text-brand-cream-muted">{p.equipo_nombre}</div>
                        </div>
                      </div>
                      <span className="text-brand-cream-bright font-black italic text-xs">
                        #{globalRank}
                      </span>
                    </button>
                  )
                })
              ) : (
                <div className="px-4 py-3 text-xs text-brand-cream-muted italic text-center">
                  Sin coincidencias
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5 w-full lg:w-auto items-center justify-end">
          <button
            type="button"
            onClick={() => setAutoRefresh((prev) => !prev)}
            title="Activar o pausar actualización automática cada 15s"
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-[11px] font-mono font-bold uppercase tracking-wider transition ${
              autoRefresh
                ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200'
                : 'bg-[#120b0c] border-white/15 text-brand-cream-muted'
            }`}
          >
            <Radio className={`w-3.5 h-3.5 ${autoRefresh ? 'animate-pulse text-emerald-300' : ''}`} />
            <span>{autoRefresh ? 'EN VIVO · 15s' : 'PAUSADO'}</span>
            {lastUpdated && <span className="opacity-70 hidden sm:inline">· {lastUpdated}</span>}
          </button>

          <button
            type="button"
            onClick={() => void fetchLatest()}
            disabled={isRefreshing}
            title="Actualizar ranking ahora"
            className="inline-flex items-center justify-center p-2 rounded-lg bg-[#120b0c] hover:bg-white/10 border border-white/15 text-brand-cream transition disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>

          <div className="relative group">
            <button
              type="button"
              className="flex items-center gap-2 bg-[#120b0c] hover:bg-white/10 text-brand-cream px-3.5 py-2 rounded-lg border border-white/15 text-xs font-bold uppercase tracking-wider"
            >
              <Info className="w-4 h-4 text-brand-cream-bright" />
              <span className="hidden sm:inline">Sistema Competitivo</span>
            </button>
            <div className="absolute right-0 top-full mt-2 w-72 bg-[#181011] border border-white/15 rounded-lg shadow-2xl p-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-40">
              <h4 className="text-brand-cream-bright font-bold uppercase text-xs mb-2.5 border-b border-brand-border pb-2">
                Fórmula MVP por Rol (0–100+)
              </h4>
              <ul className="space-y-1.5 text-[11px] text-brand-cream-muted">
                <li className="flex justify-between">
                  <span>KP% (Participación)</span>
                  <span className="font-bold text-emerald-300">25%–45% según rol</span>
                </li>
                <li className="flex justify-between">
                  <span>DMG% (Daño del equipo)</span>
                  <span className="font-bold text-emerald-300">10%–35% según rol</span>
                </li>
                <li className="flex justify-between">
                  <span>Eficiencia KDA (techo 6.0)</span>
                  <span className="font-bold text-brand-cream">15%–25%</span>
                </li>
                <li className="flex justify-between">
                  <span>CS/min normalizado al rol</span>
                  <span className="font-bold text-brand-cream">5%–15%</span>
                </li>
                <li className="flex justify-between">
                  <span>Victoria</span>
                  <span className="font-bold text-emerald-300">10%–15%</span>
                </li>
                <li className="flex justify-between border-t border-brand-border/60 pt-1.5 mt-1.5">
                  <span>Factor Fase (Cuartos→Final)</span>
                  <span className="font-bold text-brand-cream-bright">1.08x → 1.25x</span>
                </li>
                <li className="text-[10px] text-brand-cream-muted/80 pt-1">
                  Promedio bayesiano para evitar sesgo por 1 sola partida.
                </li>
              </ul>
            </div>
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="bg-[#120b0c] border border-white/15 text-brand-cream text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-brand-cream"
          >
            <option value="all">Todos los Roles</option>
            <option value="TOP">Top</option>
            <option value="JUNGLE">Jungle</option>
            <option value="MID">Mid</option>
            <option value="ADC">ADC</option>
            <option value="SUPPORT">Support</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-[#1b1213] rounded-xl border border-white/10 border-dashed">
          <p className="text-brand-cream-bright font-bold">No hay jugadores para este filtro.</p>
        </div>
      ) : (
        <>
          <div className="flex flex-col md:flex-row items-end justify-center gap-6 mb-12">
            {podiumOrdered.map(({ player, rank }) => {
              const heightClass =
                rank === 1 ? 'md:h-80' : rank === 2 ? 'md:h-72' : 'md:h-64'
              const podiumStyle =
                rank === 1
                  ? 'border-amber-300/70 bg-gradient-to-b from-amber-300/15 via-[#1b1213] to-[#140c0d] shadow-[0_0_40px_rgba(252,211,77,0.14)] order-first md:order-none'
                  : rank === 2
                    ? 'border-slate-300/45 bg-gradient-to-b from-slate-300/10 via-[#1b1213] to-[#140c0d]'
                    : 'border-amber-600/50 bg-gradient-to-b from-amber-700/15 via-[#1b1213] to-[#140c0d]'
              const isHighlighted = highlightedId === player.id
              return (
                <Link
                  key={player.id}
                  id={`mvp-player-${player.id}`}
                  href={`/jugador/${player.id}`}
                  className={`w-full md:w-1/3 ${heightClass} ${podiumStyle} ${
                    isHighlighted ? 'ring-2 ring-brand-cream' : ''
                  } pde-shimmer-card border rounded-t-2xl flex flex-col items-center justify-end p-6 relative group transition-all hover:border-brand-cream`}
                >
                  <span
                    className={`absolute top-3 right-4 text-5xl font-black italic select-none ${
                      rank === 1
                        ? 'text-amber-300/35'
                        : rank === 2
                          ? 'text-slate-300/25'
                          : 'text-amber-600/30'
                    }`}
                  >
                    #{rank}
                  </span>
                  <img
                    src={player.equipo_logo || '/images/default-team.svg'}
                    alt={player.equipo_nombre}
                    className="w-14 h-14 object-contain mb-3 group-hover:scale-110 transition-transform duration-300"
                  />
                  <h2 className="text-2xl font-black text-brand-cream-bright italic uppercase tracking-tight truncate max-w-full">
                    {player.nombre_invocador}
                  </h2>
                  <div className="text-xs text-brand-cream-muted uppercase font-bold tracking-wider mb-4">
                    {player.equipo_nombre} ·{' '}
                    {ROLE_LABELS[(player.rol_juego || '').toUpperCase()] ||
                      player.rol_juego ||
                      'FILL'}
                  </div>
                  <div className="w-full bg-[#120b0c]/95 border border-white/10 rounded-lg py-2.5 px-3 text-center">
                    <div className="text-3xl font-black italic text-brand-cream-bright leading-none">
                      {Number(player.mvp_score || 0).toFixed(1)}
                    </div>
                    <div className="text-[10px] text-brand-cream-muted uppercase font-bold tracking-wider mt-1.5">
                      <span className="text-emerald-300">
                        KP {Number(player.kp_pct || 0).toFixed(0)}%
                      </span>{' '}
                      ·{' '}
                      <span className="text-amber-200">
                        DMG {Number(player.dmg_share_pct || 0).toFixed(0)}%
                      </span>{' '}
                      · KDA {Number(player.kda_ratio || 0).toFixed(2)}
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>

          {rest.length > 0 && (
            <div className="space-y-3">
              {rest.map((player, idx) => {
                const rank = idx + 4
                const isHighlighted = highlightedId === player.id
                return (
                  <Link
                    key={player.id}
                    id={`mvp-player-${player.id}`}
                    href={`/jugador/${player.id}`}
                    className={`flex items-center bg-[#1b1213] border border-white/10 p-4 rounded-xl hover:border-brand-cream/70 transition-all shadow-md ${
                      isHighlighted ? 'ring-2 ring-brand-cream' : ''
                    }`}
                  >
                    <div className="w-12 text-center font-black text-brand-cream-muted text-xl italic">
                      #{rank}
                    </div>
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <img
                        src={player.equipo_logo || '/images/default-team.svg'}
                        alt={player.equipo_nombre}
                        className="w-10 h-10 object-contain shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-brand-cream-bright font-bold uppercase italic text-lg truncate">
                          {player.nombre_invocador}
                        </div>
                        <div className="text-xs text-brand-cream-muted font-bold uppercase">
                          {player.equipo_nombre} ·{' '}
                          {ROLE_LABELS[(player.rol_juego || '').toUpperCase()] ||
                            player.rol_juego ||
                            'FILL'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-5 md:gap-6 text-right">
                      <div className="hidden sm:block">
                        <div className="text-sm font-bold text-emerald-300">
                          {Number(player.kp_pct || 0).toFixed(0)}%
                        </div>
                        <div className="text-[10px] text-brand-cream-muted uppercase">KP%</div>
                      </div>
                      <div className="hidden md:block">
                        <div className="text-sm font-bold text-amber-200">
                          {Number(player.dmg_share_pct || 0).toFixed(0)}%
                        </div>
                        <div className="text-[10px] text-brand-cream-muted uppercase">DMG%</div>
                      </div>
                      <div className="hidden md:block">
                        <div className="text-sm font-bold text-sky-200">
                          {Number(player.kda_ratio || 0).toFixed(2)}
                        </div>
                        <div className="text-[10px] text-brand-cream-muted uppercase">KDA</div>
                      </div>
                      <div className="w-20 sm:w-24">
                        <div className="text-2xl font-black text-brand-cream-bright italic">
                          {Number(player.mvp_score || 0).toFixed(1)}
                        </div>
                        <div className="text-[10px] text-brand-cream-muted uppercase font-bold">
                          PUNTOS
                        </div>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}
