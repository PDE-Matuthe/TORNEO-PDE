'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Info, Search } from 'lucide-react'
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
  const [roleFilter, setRoleFilter] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [highlightedId, setHighlightedId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    if (roleFilter === 'all') return ranking
    return ranking.filter((p) => normalizeRole(p.rol_juego) === roleFilter)
  }, [ranking, roleFilter])

  const searchMatches = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return []
    return ranking.filter((p) => p.nombre_invocador.toLowerCase().includes(q)).slice(0, 8)
  }, [ranking, search])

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
      <div className="sticky top-20 z-30 bg-brand-surface/95 backdrop-blur-md p-4 rounded-xl border border-brand-border shadow-xl mb-10 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-brand-cream-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar jugador..."
            className="w-full pl-9 pr-3 py-2 text-sm text-brand-cream bg-brand-surface-alt border border-brand-border rounded-lg placeholder:text-brand-cream-muted/60 focus:outline-none focus:border-brand-cream"
          />

          {search.trim() !== '' && (
            <div className="absolute top-full left-0 w-full mt-2 bg-brand-surface border border-brand-border rounded-lg shadow-2xl max-h-60 overflow-y-auto z-40">
              {searchMatches.length > 0 ? (
                searchMatches.map((p) => {
                  const globalRank = ranking.findIndex((x) => x.id === p.id) + 1
                  return (
                    <button
                      type="button"
                      key={p.id}
                      onClick={() => scrollToPlayer(p.id)}
                      className="w-full text-left px-4 py-2.5 hover:bg-brand-surface-alt border-b border-brand-border/60 last:border-0 flex justify-between items-center"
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

        <div className="flex gap-3 w-full md:w-auto items-center justify-end">
          <div className="relative group">
            <button
              type="button"
              className="flex items-center gap-2 bg-brand-surface-alt hover:bg-brand-border text-brand-cream px-4 py-2 rounded-lg border border-brand-border text-xs font-bold uppercase tracking-wider"
            >
              <Info className="w-4 h-4 text-brand-cream-bright" />
              <span className="hidden sm:inline">Sistema de Puntos</span>
            </button>
            <div className="absolute right-0 top-full mt-2 w-64 bg-brand-surface border border-brand-border rounded-lg shadow-2xl p-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-40">
              <h4 className="text-brand-cream-bright font-bold uppercase text-xs mb-3 border-b border-brand-border pb-2">
                Fórmula MVP
              </h4>
              <ul className="space-y-1.5 text-xs text-brand-cream-muted">
                <li className="flex justify-between">
                  <span>Kill</span>
                  <span className="font-bold text-emerald-300">+3 pts</span>
                </li>
                <li className="flex justify-between">
                  <span>Asistencia</span>
                  <span className="font-bold text-emerald-300">+1.5 pts</span>
                </li>
                <li className="flex justify-between">
                  <span>Muerte</span>
                  <span className="font-bold text-brand-cream-bright">-1 pt</span>
                </li>
                <li className="flex justify-between">
                  <span>Victoria</span>
                  <span className="font-bold text-emerald-300">+10 pts</span>
                </li>
                <li className="flex justify-between">
                  <span>Farm (CS/min)</span>
                  <span className="font-bold text-emerald-300">+1 pt</span>
                </li>
              </ul>
            </div>
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="bg-brand-surface-alt border border-brand-border text-brand-cream text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-brand-cream"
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
        <div className="text-center py-16 bg-brand-surface rounded-xl border border-brand-border border-dashed">
          <p className="text-brand-cream-bright font-bold">No hay jugadores para este filtro.</p>
        </div>
      ) : (
        <>
          <div className="flex flex-col md:flex-row items-end justify-center gap-6 mb-12">
            {podiumOrdered.map(({ player, rank }) => {
              const heightClass =
                rank === 1 ? 'md:h-80' : rank === 2 ? 'md:h-72' : 'md:h-64'
              const isHighlighted = highlightedId === player.id
              return (
                <Link
                  key={player.id}
                  id={`mvp-player-${player.id}`}
                  href={`/jugador/${player.id}`}
                  className={`w-full md:w-1/3 ${heightClass} ${
                    rank === 1
                      ? 'border-brand-cream bg-gradient-to-b from-brand-cream/15 to-brand-surface shadow-[0_0_40px_rgba(225,217,212,0.18)] order-first md:order-none'
                      : 'border-brand-border bg-brand-surface'
                  } ${
                    isHighlighted ? 'ring-2 ring-brand-cream' : ''
                  } border rounded-t-2xl flex flex-col items-center justify-end p-6 relative group transition-all hover:border-brand-cream`}
                >
                  <span className="absolute top-3 right-4 text-5xl font-black italic text-brand-cream/15 select-none">
                    #{rank}
                  </span>
                  <img
                    src={player.equipo_logo || '/images/default-team.svg'}
                    alt={player.equipo_nombre}
                    className="w-14 h-14 object-contain mb-3"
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
                  <div className="w-full bg-brand-surface-alt/90 border border-brand-border rounded-lg py-2.5 text-center">
                    <div className="text-3xl font-black italic text-brand-cream-bright leading-none">
                      {Math.round(Number(player.mvp_score || 0))}
                    </div>
                    <div className="text-[10px] text-brand-cream-muted uppercase font-bold tracking-widest mt-1">
                      PUNTOS MVP · KDA {Number(player.kda_ratio || 0).toFixed(2)}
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
                    className={`flex items-center bg-brand-surface border border-brand-border p-4 rounded-xl hover:border-brand-cream transition-all ${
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
                    <div className="flex items-center gap-6 text-right">
                      <div className="hidden md:block">
                        <div className="text-sm font-bold text-brand-cream">
                          {Number(player.kda_ratio || 0).toFixed(2)}
                        </div>
                        <div className="text-[10px] text-brand-cream-muted uppercase">KDA</div>
                      </div>
                      <div className="w-24">
                        <div className="text-2xl font-black text-brand-cream-bright italic">
                          {Math.round(Number(player.mvp_score || 0))}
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
