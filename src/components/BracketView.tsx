'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Crown,
  Target,
  Trophy,
  User,
  XCircle,
} from 'lucide-react'
import type { FaseTorneo, PartidaConEquipos } from '@/types/database'
import { formatFechaCortaAR } from '@/lib/format'
import { RevealOnScroll } from '@/components/home/RevealOnScroll'
import type {
  MatchPredictionItem,
  PredictionLeaderboardRow,
} from '@/app/api/predicciones/route'

const STORAGE_KEY_ID = 'pde_pickem_user_key'
const STORAGE_KEY_NAME = 'pde_pickem_user_name'

const POINTS_BY_FASE: Record<FaseTorneo, number> = {
  Dieciseisavos: 10,
  Octavos: 15,
  Cuartos: 25,
  Semifinal: 40,
  Final: 60,
}

interface BracketViewProps {
  partidas: PartidaConEquipos[]
  torneoNombre?: string | null
  embedded?: boolean
}

function BracketMatchCard({
  match,
  fallbackPos,
  isFinal = false,
  predInfo,
  submitting,
  onVote,
}: {
  match?: PartidaConEquipos
  fallbackPos: number
  isFinal?: boolean
  predInfo?: MatchPredictionItem
  submitting: boolean
  onVote: (partidaId: string, equipoId: string) => void
}) {
  if (!match) {
    return (
      <div
        className={`w-full bg-brand-surface/60 border rounded-lg overflow-hidden opacity-60 select-none ${
          isFinal ? 'border-brand-cream/60' : 'border-brand-border/70'
        }`}
      >
        <div className="flex items-center gap-2.5 px-3 py-2 border-b border-brand-border/60">
          <div className="w-5 h-5 bg-brand-surface-alt rounded-full shrink-0" />
          <span className="text-xs font-bold text-brand-cream-muted italic truncate">
            Por definir
          </span>
        </div>
        <div className="flex items-center gap-2.5 px-3 py-2">
          <div className="w-5 h-5 bg-brand-surface-alt rounded-full shrink-0" />
          <span className="text-xs font-bold text-brand-cream-muted italic truncate">
            Por definir
          </span>
        </div>
      </div>
    )
  }

  const isConfirmed = Boolean(match.equipo_azul && match.equipo_rojo)
  const canVote = isConfirmed && match.estado === 'PROGRAMADO'
  const hasWinner = Boolean(match.ganador_id)
  const isAzulWinner = hasWinner && match.ganador_id === match.equipo_azul_id
  const isRojoWinner = hasWinner && match.ganador_id === match.equipo_rojo_id

  const userPick = predInfo?.user_pick_equipo_id ?? null
  const pickedAzul = Boolean(userPick && userPick === match.equipo_azul_id)
  const pickedRojo = Boolean(userPick && userPick === match.equipo_rojo_id)
  const azulPct = predInfo?.azul_pct ?? 50
  const rojoPct = predInfo?.rojo_pct ?? 50
  const totalVotes = predInfo?.total_votes ?? 0

  const isFinished = match.estado === 'FINALIZADO'
  const userWon = Boolean(isFinished && match.ganador_id && userPick === match.ganador_id)
  const userLost = Boolean(
    isFinished && match.ganador_id && userPick && userPick !== match.ganador_id
  )
  const ptsFase = POINTS_BY_FASE[match.fase_torneo] ?? 15

  const renderTeamRow = (side: 'azul' | 'rojo') => {
    const team = side === 'azul' ? match.equipo_azul : match.equipo_rojo
    const isWinner = side === 'azul' ? isAzulWinner : isRojoWinner
    const isPicked = side === 'azul' ? pickedAzul : pickedRojo
    const pct = side === 'azul' ? azulPct : rojoPct

    const rowClasses = `w-full flex items-center justify-between px-3 py-2 text-left transition-colors ${
      side === 'azul' ? 'border-b border-white/10' : ''
    } ${
      isPicked
        ? 'bg-brand-cream text-brand-surface-alt'
        : isWinner
          ? 'bg-brand-cream/15 border-l-2 ' +
            (side === 'azul' ? 'border-l-sky-400' : 'border-l-rose-500')
          : `${
              side === 'azul'
                ? 'border-l-2 border-l-sky-400/70'
                : 'border-l-2 border-l-rose-500/70'
            } ${canVote ? 'hover:bg-white/5' : ''}`
    }`

    const inner = (
      <>
        <div className="flex items-center gap-2 min-w-0">
          <img
            src={team?.logo_url || '/images/default-team.svg'}
            alt={team?.nombre || 'Por definir'}
            className="w-5 h-5 object-contain shrink-0 group-hover:scale-110 transition-transform duration-300"
          />
          <span
            className={`text-xs font-bold truncate ${
              isPicked
                ? 'text-brand-surface-alt font-black'
                : team
                  ? isWinner
                    ? 'text-brand-cream-bright'
                    : 'text-brand-cream'
                  : 'text-brand-cream-muted italic'
            }`}
          >
            {team?.nombre || 'Por definir'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 pl-1.5 shrink-0">
          {isConfirmed && (
            <span
              className={`text-[10px] font-mono font-bold ${
                isPicked ? 'text-brand-surface-alt/80' : 'text-brand-cream-muted'
              }`}
            >
              {pct}%
            </span>
          )}
          <span
            className={`font-mono font-black text-xs ${
              isPicked
                ? 'text-brand-surface-alt'
                : isWinner
                  ? 'text-brand-cream-bright'
                  : 'text-brand-cream-muted'
            }`}
          >
            {hasWinner ? (isWinner ? '1' : '0') : isPicked ? '✓' : '-'}
          </span>
        </div>
      </>
    )

    if (canVote && team) {
      return (
        <button
          type="button"
          disabled={submitting}
          onClick={() => onVote(match.id, team.id)}
          title={`Predecir victoria de ${team.nombre} (+${ptsFase} pts)`}
          className={`${rowClasses} cursor-pointer disabled:opacity-60`}
        >
          {inner}
        </button>
      )
    }

    return (
      <Link href={`/partida/${match.id}`} className={`${rowClasses} block`}>
        {inner}
      </Link>
    )
  }

  return (
    <div
      className={`group pde-shimmer-card w-full bg-[#1b1213] border rounded-lg overflow-hidden shadow-lg hover:-translate-y-0.5 transition-all duration-300 ${
        isFinal
          ? 'border-amber-300/70 shadow-[0_0_30px_rgba(252,211,77,0.16)]'
          : 'border-white/10 hover:border-brand-cream/70'
      }`}
    >
      {renderTeamRow('azul')}
      {renderTeamRow('rojo')}

      {isConfirmed && (
        <div className="h-1 w-full bg-[#120b0c] flex overflow-hidden">
          <div
            style={{ width: `${azulPct}%` }}
            className="h-full bg-sky-400 transition-all duration-500"
          />
          <div
            style={{ width: `${rojoPct}%` }}
            className="h-full bg-rose-500 transition-all duration-500"
          />
        </div>
      )}

      <div className="px-2.5 py-1 bg-[#140c0d] flex justify-between items-center text-[10px] text-brand-cream-muted font-bold uppercase tracking-wider border-t border-white/10 gap-1">
        <div className="flex items-center gap-1.5 min-w-0 truncate">
          <span>#{match.posicion_bracket ?? fallbackPos}</span>
          {match.estado === 'EN_VIVO' ? (
            <span className="text-brand-cream-bright animate-pulse">● LIVE</span>
          ) : isFinished ? (
            userWon ? (
              <span className="inline-flex items-center gap-0.5 text-emerald-300">
                <CheckCircle2 className="w-3 h-3" /> +{ptsFase}
              </span>
            ) : userLost ? (
              <span className="inline-flex items-center gap-0.5 text-brand-cream-muted">
                <XCircle className="w-3 h-3" /> 0
              </span>
            ) : (
              <span className="text-emerald-300">Fin</span>
            )
          ) : (
            <span className="truncate">{formatFechaCortaAR(match.fecha_partida)}</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isConfirmed && totalVotes > 0 && (
            <span className="font-mono text-[9px] opacity-80">{totalVotes}v</span>
          )}
          <Link
            href={`/partida/${match.id}`}
            className="text-brand-cream hover:text-brand-cream-bright underline underline-offset-2"
          >
            Ficha
          </Link>
        </div>
      </div>
    </div>
  )
}

function RoundConnector({ direction }: { direction: 'right' | 'left' }) {
  return (
    <div className="flex flex-col items-center justify-center px-1 xl:px-2 shrink-0">
      <div className="h-full w-px bg-white/10 relative flex items-center justify-center">
        <div className="w-6 h-6 bg-[#181011] border border-white/15 rounded-full flex items-center justify-center z-10">
          {direction === 'right' ? (
            <ChevronRight className="w-3.5 h-3.5 text-brand-cream" />
          ) : (
            <ChevronLeft className="w-3.5 h-3.5 text-brand-cream" />
          )}
        </div>
      </div>
    </div>
  )
}

export function BracketView({ partidas, torneoNombre, embedded = false }: BracketViewProps) {
  const [usuarioKey, setUsuarioKey] = useState('')
  const [nombreUsuario, setNombreUsuario] = useState('')
  const [predMatches, setPredMatches] = useState<MatchPredictionItem[]>([])
  const [leaderboard, setLeaderboard] = useState<PredictionLeaderboardRow[]>([])
  const [submittingId, setSubmittingId] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    let storedKey = localStorage.getItem(STORAGE_KEY_ID) || ''
    if (!storedKey) {
      storedKey =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
      localStorage.setItem(STORAGE_KEY_ID, storedKey)
    }
    const storedName = localStorage.getItem(STORAGE_KEY_NAME) || 'InvocadorPDE'
    setUsuarioKey(storedKey)
    setNombreUsuario(storedName)
  }, [])

  const loadPredictions = useCallback(async (uKey: string) => {
    try {
      const qs = uKey ? `?usuarioKey=${encodeURIComponent(uKey)}` : ''
      const res = await fetch(`/api/predicciones${qs}`, { cache: 'no-store' })
      if (!res.ok) return
      const json = (await res.json()) as {
        matches?: MatchPredictionItem[]
        leaderboard?: PredictionLeaderboardRow[]
      }
      if (Array.isArray(json.matches)) setPredMatches(json.matches)
      if (Array.isArray(json.leaderboard)) setLeaderboard(json.leaderboard)
    } catch {
      // Ignorar errores transitorios
    }
  }, [])

  useEffect(() => {
    if (!usuarioKey) return
    void loadPredictions(usuarioKey)
  }, [usuarioKey, loadPredictions])

  function handleNameChange(val: string) {
    setNombreUsuario(val)
    localStorage.setItem(STORAGE_KEY_NAME, val)
  }

  async function handleVote(partidaId: string, equipoElegidoId: string) {
    const cleanName = nombreUsuario.trim()
    if (!cleanName) {
      setErrorMsg('Ingresa tu apodo antes de votar en el bracket.')
      return
    }
    setErrorMsg(null)
    setSubmittingId(partidaId)
    try {
      const res = await fetch('/api/predicciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          partidaId,
          usuarioKey,
          nombreUsuario: cleanName,
          equipoElegidoId,
        }),
      })
      const json = (await res.json()) as { error?: string }
      if (!res.ok) {
        setErrorMsg(json.error || 'No se pudo guardar tu predicción.')
        return
      }
      await loadPredictions(usuarioKey)
    } catch {
      setErrorMsg('Error de conexión al guardar predicción.')
    } finally {
      setSubmittingId(null)
    }
  }

  const predByMatchId = useMemo(
    () => new Map(predMatches.map((m) => [m.id, m])),
    [predMatches]
  )

  const myStats = useMemo(() => {
    const idx = leaderboard.findIndex((r) => r.usuario_key === usuarioKey)
    if (idx === -1) return null
    return { rank: idx + 1, ...leaderboard[idx] }
  }, [leaderboard, usuarioKey])

  const tieneDieciseisavos = partidas.some((p) => p.fase_torneo === 'Dieciseisavos')

  const wingFases: FaseTorneo[] = tieneDieciseisavos
    ? ['Dieciseisavos', 'Octavos', 'Cuartos', 'Semifinal']
    : ['Octavos', 'Cuartos', 'Semifinal']

  const idealCounts: Record<FaseTorneo, number> = {
    Dieciseisavos: 16,
    Octavos: 8,
    Cuartos: 4,
    Semifinal: 2,
    Final: 1,
  }

  const bracketData: Record<FaseTorneo, PartidaConEquipos[]> = {
    Dieciseisavos: [],
    Octavos: [],
    Cuartos: [],
    Semifinal: [],
    Final: [],
  }

  for (const p of partidas) {
    if (bracketData[p.fase_torneo]) {
      bracketData[p.fase_torneo].push(p)
    }
  }

  function buildSlots(fase: FaseTorneo): Array<PartidaConEquipos | undefined> {
    const matches = bracketData[fase]
    const totalSlots = Math.max(matches.length, idealCounts[fase])
    return Array.from({ length: totalSlots }, (_, idx) => {
      const pos = idx + 1
      return (
        matches.find((m) => m.posicion_bracket === pos) ||
        matches.filter((m) => !m.posicion_bracket)[idx]
      )
    })
  }

  const finalSlot = buildSlots('Final')[0]
  const rightWingFases = [...wingFases].reverse()

  return (
    <div
      className={
        embedded
          ? 'w-full max-w-[1480px] mx-auto px-3 sm:px-5 pt-4 pb-16 overflow-x-hidden min-h-[65vh] space-y-10'
          : 'w-full max-w-[1480px] mx-auto px-3 sm:px-5 py-12 overflow-x-hidden min-h-[75vh] space-y-10'
      }
    >
      {!embedded && (
        <div className="text-center mb-6">
          <h1 className="text-4xl md:text-6xl font-black text-brand-cream-bright italic uppercase tracking-tighter mb-2">
            Fase Eliminatoria
          </h1>
          <p className="text-brand-cream-muted uppercase tracking-widest text-xs font-bold">
            {torneoNombre || 'Camino al Campeonato'}
          </p>
        </div>
      )}

      {/* Barra de Pick'em / Predicciones directo en el Bracket */}
      <div className="max-w-5xl mx-auto bg-[#1b1213] border border-white/10 clip-slash p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xl">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-brand-cream-bright text-xs font-mono font-bold uppercase tracking-widest">
            <Target className="w-4 h-4 text-brand-cream" />
            <span>Predice en duelos confirmados</span>
          </div>

          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-brand-cream-muted" />
            <input
              type="text"
              value={nombreUsuario}
              onChange={(e) => handleNameChange(e.target.value)}
              maxLength={32}
              placeholder="Tu apodo"
              className="w-44 bg-[#120b0c] border border-white/15 rounded-lg px-3 py-1.5 text-xs font-bold text-brand-cream-bright focus:outline-none focus:border-brand-cream"
            />
          </div>

          {myStats && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#120b0c] border border-brand-cream/40 rounded-lg text-[11px] font-mono">
              <span className="font-black text-brand-cream-bright">#{myStats.rank}</span>
              <span className="text-white/20">·</span>
              <span className="font-black text-emerald-300">{myStats.puntos} pts</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-brand-cream-muted">
          <span className="px-2 py-1 rounded bg-[#120b0c] border border-white/10">
            Octavos <span className="text-brand-cream-bright">+15</span>
          </span>
          <span className="px-2 py-1 rounded bg-[#120b0c] border border-white/10">
            Cuartos <span className="text-brand-cream-bright">+25</span>
          </span>
          <span className="px-2 py-1 rounded bg-[#120b0c] border border-white/10">
            Semi <span className="text-brand-cream-bright">+40</span>
          </span>
          <span className="px-2 py-1 rounded bg-[#120b0c] border border-white/10">
            Final <span className="text-brand-cream-bright">+60</span>
          </span>
        </div>
      </div>

      {errorMsg && (
        <div className="max-w-3xl mx-auto p-3 rounded-lg bg-brand-surface-alt border border-brand-cream text-brand-cream-bright text-xs font-bold text-center">
          {errorMsg}
        </div>
      )}

      {/* Cuadro simétrico de Bracket */}
      <div className="w-full mx-auto flex flex-row items-stretch justify-center pb-4">
        {/* ALA IZQUIERDA (posiciones 1..4 en Octavos -> Cuartos 1..2 -> Semi 1) */}
        {wingFases.map((fase, faseIdx) => {
          const slots = buildSlots(fase)
          const half = Math.ceil(slots.length / 2)
          const leftSlots = slots.slice(0, half)

          return (
            <RevealOnScroll
              key={`left-${fase}`}
              variant="left"
              delayMs={faseIdx * 100}
              className="flex flex-row items-stretch flex-1 min-w-0 max-w-[235px]"
            >
              <div className="flex flex-col justify-center relative flex-1 min-w-0">
                <div className="mb-5 text-center">
                  <span className="bg-[#181011] text-brand-cream-bright px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] rounded border border-white/15 shadow">
                    {fase}
                  </span>
                </div>

                <div className="flex flex-col justify-around flex-grow gap-4">
                  {leftSlots.map((match, idx) => (
                    <BracketMatchCard
                      key={match?.id ?? `left-${fase}-${idx}`}
                      match={match}
                      fallbackPos={idx + 1}
                      predInfo={match ? predByMatchId.get(match.id) : undefined}
                      submitting={Boolean(match && submittingId === match.id)}
                      onVote={(pId, eqId) => void handleVote(pId, eqId)}
                    />
                  ))}
                </div>
              </div>

              <RoundConnector direction="right" />
            </RevealOnScroll>
          )
        })}

        {/* GRAN FINAL EN EL CENTRO */}
        <RevealOnScroll
          variant="scale"
          delayMs={wingFases.length * 100}
          className="flex flex-col justify-center relative flex-1 min-w-0 max-w-[215px]"
        >
          <div className="mb-5 text-center">
            <span className="inline-flex items-center gap-1.5 bg-amber-300 text-brand-obsidian px-3.5 py-1 text-[10px] font-black uppercase tracking-[0.22em] rounded shadow">
              <Crown className="w-3.5 h-3.5" />
              <span>Gran Final</span>
            </span>
          </div>

          <div className="flex flex-col justify-center flex-grow">
            <BracketMatchCard
              match={finalSlot}
              fallbackPos={1}
              isFinal
              predInfo={finalSlot ? predByMatchId.get(finalSlot.id) : undefined}
              submitting={Boolean(finalSlot && submittingId === finalSlot.id)}
              onVote={(pId, eqId) => void handleVote(pId, eqId)}
            />
          </div>
        </RevealOnScroll>

        {/* ALA DERECHA (Semi 2 <- Cuartos 3..4 <- posiciones 5..8 en Octavos) */}
        {rightWingFases.map((fase, revIdx) => {
          const slots = buildSlots(fase)
          const half = Math.ceil(slots.length / 2)
          const rightSlots = slots.slice(half)
          const delayStep = rightWingFases.length - 1 - revIdx

          return (
            <RevealOnScroll
              key={`right-${fase}`}
              variant="right"
              delayMs={delayStep * 100}
              className="flex flex-row items-stretch flex-1 min-w-0 max-w-[235px]"
            >
              <RoundConnector direction="left" />

              <div className="flex flex-col justify-center relative flex-1 min-w-0">
                <div className="mb-5 text-center">
                  <span className="bg-[#181011] text-brand-cream-bright px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] rounded border border-white/15 shadow">
                    {fase}
                  </span>
                </div>

                <div className="flex flex-col justify-around flex-grow gap-4">
                  {rightSlots.map((match, idx) => (
                    <BracketMatchCard
                      key={match?.id ?? `right-${fase}-${idx}`}
                      match={match}
                      fallbackPos={half + idx + 1}
                      predInfo={match ? predByMatchId.get(match.id) : undefined}
                      submitting={Boolean(match && submittingId === match.id)}
                      onVote={(pId, eqId) => void handleVote(pId, eqId)}
                    />
                  ))}
                </div>
              </div>
            </RevealOnScroll>
          )
        })}
      </div>

      {/* Tabla de Aciertos debajo del Bracket */}
      <div className="max-w-3xl mx-auto pt-4 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-5 h-5 text-amber-300" />
            <h2 className="text-xl sm:text-2xl font-black italic uppercase text-brand-cream-bright">
              Tabla de Predicciones
            </h2>
          </div>
          <span className="text-xs font-mono text-brand-cream-muted uppercase">
            {leaderboard.length} participantes
          </span>
        </div>

        {leaderboard.length === 0 ? (
          <div className="py-10 text-center text-sm text-brand-cream-muted bg-[#1b1213] border border-white/10 border-dashed rounded-xl">
            Haz clic en cualquier equipo de un duelo confirmado para registrar tu primera predicción.
          </div>
        ) : (
          <div className="bg-[#1b1213] border border-white/10 rounded-xl overflow-hidden shadow-xl">
            <div className="grid grid-cols-12 px-4 py-2.5 bg-[#140c0d] border-b border-white/10 text-[10px] font-mono font-bold uppercase tracking-widest text-brand-cream-muted">
              <span className="col-span-2">#</span>
              <span className="col-span-5">Jugador</span>
              <span className="col-span-3 text-center">Aciertos</span>
              <span className="col-span-2 text-right">Puntos</span>
            </div>

            <div className="divide-y divide-white/10">
              {leaderboard.map((row, idx) => {
                const isMe = row.usuario_key === usuarioKey
                return (
                  <div
                    key={row.usuario_key}
                    className={`grid grid-cols-12 items-center px-4 py-3 text-sm ${
                      isMe ? 'bg-brand-cream/15' : ''
                    }`}
                  >
                    <span className="col-span-2 font-black italic text-brand-cream-muted">
                      #{idx + 1}
                    </span>
                    <div className="col-span-5 min-w-0 pr-2">
                      <div className="font-bold text-brand-cream-bright truncate">
                        {row.nombre_usuario}
                        {isMe && (
                          <span className="ml-1.5 text-[10px] font-mono uppercase text-brand-cream">
                            (Tú)
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] font-mono text-brand-cream-muted">
                        {row.efectividad_pct}% efectividad
                      </div>
                    </div>
                    <span className="col-span-3 text-center font-mono text-xs text-brand-cream">
                      {row.aciertos}/{row.resueltas}
                    </span>
                    <span className="col-span-2 text-right font-black italic text-brand-cream-bright">
                      {row.puntos}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
