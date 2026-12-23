'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { CheckCircle2, Loader2, RefreshCw, ShieldAlert } from 'lucide-react'
import {
  buildRiotId,
  RANK_OPTIONS,
  ROLE_OPTIONS,
  type RolJuego,
} from '@/lib/inscripciones-constants'

export interface RiotPlayerRowSnapshot {
  rol: RolJuego
  gameName: string
  tag: string
  rango: string
  valid: boolean
  normalized: string
  touched: boolean
}

interface RiotPlayerRowProps {
  prefix: string
  placeholder: string
  required?: boolean
  disabled?: boolean
  defaultRol: RolJuego
  defaultGameName: string
  defaultTag: string
  defaultRango: string
  isDuplicate?: boolean
  showValidationError?: boolean
  onValidityChange?: (valid: boolean) => void
  onPlayerChange?: (snapshot: RiotPlayerRowSnapshot) => void
}

type LookupState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'found'; label: string }
  | { kind: 'unconfigured' }
  | { kind: 'error'; msg: string }

function getRankPillClass(rango: string): string {
  if (rango === 'Challenger') return 'border-amber-300/60 bg-amber-950/70 text-amber-200'
  if (rango === 'Grandmaster') return 'border-rose-400/60 bg-rose-950/70 text-rose-200'
  if (rango === 'Master') return 'border-purple-400/60 bg-purple-950/70 text-purple-200'
  if (rango.startsWith('Diamante')) return 'border-sky-400/55 bg-sky-950/70 text-sky-200'
  if (rango.startsWith('Esmeralda')) return 'border-emerald-400/55 bg-emerald-950/70 text-emerald-200'
  if (rango.startsWith('Platino')) return 'border-teal-400/55 bg-teal-950/70 text-teal-200'
  if (rango.startsWith('Oro')) return 'border-yellow-400/55 bg-yellow-950/65 text-yellow-200'
  if (rango.startsWith('Plata')) return 'border-slate-300/45 bg-slate-900/70 text-slate-200'
  if (rango.startsWith('Bronce') || rango.startsWith('Hierro')) {
    return 'border-orange-400/45 bg-orange-950/65 text-orange-200'
  }
  return 'border-white/15 bg-black/55 text-brand-cream'
}

const INPUT_HUD =
  'w-full bg-black/55 border border-white/15 focus:border-brand-cream focus:shadow-[0_0_18px_rgba(225,217,212,0.16)] rounded px-3 py-2.5 text-sm text-brand-cream-bright placeholder:text-brand-cream-muted/35 focus:outline-none transition-all disabled:opacity-60'

const SELECT_HUD =
  'w-full bg-black/55 border border-white/15 focus:border-brand-cream focus:shadow-[0_0_18px_rgba(225,217,212,0.16)] rounded px-2.5 py-2.5 text-xs font-mono text-brand-cream-bright focus:outline-none transition-all disabled:opacity-60'

export function RiotPlayerRow({
  prefix,
  placeholder,
  required = false,
  disabled = false,
  defaultRol,
  defaultGameName,
  defaultTag,
  defaultRango,
  isDuplicate = false,
  showValidationError = false,
  onValidityChange,
  onPlayerChange,
}: RiotPlayerRowProps) {
  const [rol, setRol] = useState<RolJuego>(defaultRol)
  const [gameName, setGameName] = useState(defaultGameName)
  const [tag, setTag] = useState(defaultTag.replace(/^#+/, ''))
  const [rango, setRango] = useState(defaultRango || 'Unranked')
  const [lookup, setLookup] = useState<LookupState>({ kind: 'idle' })
  const lastQueryRef = useRef<string>('')

  const parsed = buildRiotId(gameName, tag)
  const touched = gameName.trim().length > 0 || tag.trim().length > 0
  const isFilled = parsed.valid

  useEffect(() => {
    onValidityChange?.(isFilled)
    onPlayerChange?.({
      rol,
      gameName,
      tag,
      rango,
      valid: isFilled,
      normalized: parsed.normalized,
      touched,
    })
  }, [rol, gameName, tag, rango, isFilled, parsed.normalized, touched, onValidityChange, onPlayerChange])

  const fetchElo = useCallback(async (cleanGame: string, cleanTag: string) => {
    setLookup({ kind: 'loading' })
    try {
      const res = await fetch(
        `/api/riot/elo?gameName=${encodeURIComponent(cleanGame)}&tagLine=${encodeURIComponent(cleanTag)}`,
        { cache: 'no-store' }
      )
      if (!res.ok) {
        setLookup({ kind: 'error', msg: 'Error al consultar Riot API.' })
        return
      }
      const data = (await res.json()) as {
        configured?: boolean
        found?: boolean
        rankLabel?: string
        queueType?: string
        leaguePoints?: number
        error?: string
      }

      if (!data.configured) {
        setLookup({ kind: 'unconfigured' })
        return
      }

      if (!data.found) {
        setLookup({ kind: 'error', msg: data.error || 'Cuenta no encontrada.' })
        return
      }

      const detected = data.rankLabel || 'Unranked'
      if (RANK_OPTIONS.includes(detected)) {
        setRango(detected)
      }
      const queueText =
        data.queueType === 'RANKED_SOLO_5x5'
          ? 'SoloQ'
          : data.queueType === 'RANKED_FLEX_SR'
            ? 'Flex'
            : ''
      const lpText =
        typeof data.leaguePoints === 'number' && detected !== 'Unranked'
          ? ` · ${data.leaguePoints} LP`
          : ''
      setLookup({
        kind: 'found',
        label: `${detected}${lpText}${queueText ? ` (${queueText})` : ''}`,
      })
    } catch {
      setLookup({ kind: 'error', msg: 'Sin respuesta de Riot API.' })
    }
  }, [])

  // Búsqueda automática de ELO con debounce de 750ms cuando se completan Nick y TAG
  useEffect(() => {
    if (disabled) return
    const cleanGame = gameName.trim()
    const cleanTag = tag.trim().replace(/^#+/, '')
    if (cleanGame.length < 2 || cleanTag.length < 2) {
      setLookup({ kind: 'idle' })
      lastQueryRef.current = ''
      return
    }

    const queryKey = `${cleanGame.toLowerCase()}#${cleanTag.toLowerCase()}`
    if (queryKey === lastQueryRef.current) return

    const timer = window.setTimeout(() => {
      lastQueryRef.current = queryKey
      void fetchElo(cleanGame, cleanTag)
    }, 750)

    return () => window.clearTimeout(timer)
  }, [gameName, tag, disabled, fetchElo])

  const handleManualRescan = () => {
    const cleanGame = gameName.trim()
    const cleanTag = tag.trim().replace(/^#+/, '')
    if (cleanGame.length < 2 || cleanTag.length < 2 || disabled) return
    lastQueryRef.current = `${cleanGame.toLowerCase()}#${cleanTag.toLowerCase()}`
    void fetchElo(cleanGame, cleanTag)
  }

  const hasError = isDuplicate || (showValidationError && (required ? !isFilled : touched && !isFilled))
  const rankLocked = lookup.kind === 'found'

  return (
    <div
      className={`p-3 rounded-lg border transition-all duration-200 space-y-2 ${
        hasError
          ? 'bg-rose-950/35 border-rose-500/70 shadow-[0_0_18px_rgba(244,63,94,0.18)] animate-pulse'
          : lookup.kind === 'loading'
            ? 'bg-sky-950/20 border-sky-400/50 shadow-[0_0_16px_rgba(56,189,248,0.15)]'
            : isFilled
              ? 'bg-emerald-950/15 border-emerald-400/45 shadow-[0_0_14px_rgba(16,185,129,0.08)]'
              : 'bg-black/35 border-white/10 hover:border-white/20'
      }`}
      style={hasError ? { animationDuration: '2.4s' } : undefined}
    >
      <div className="grid grid-cols-1 md:grid-cols-[106px_1fr_104px_156px] gap-2 items-center">
        <select
          name={`${prefix}_rol`}
          disabled={disabled}
          value={rol}
          onChange={(e) => setRol(e.target.value as RolJuego)}
          className={`${SELECT_HUD} uppercase`}
        >
          {ROLE_OPTIONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        <div className="relative">
          <input
            name={`${prefix}_game`}
            type="text"
            required={required}
            disabled={disabled}
            value={gameName}
            onChange={(e) => setGameName(e.target.value)}
            placeholder={placeholder}
            className={`${INPUT_HUD} pr-8 ${
              hasError
                ? 'border-rose-400/70 focus:border-rose-400'
                : isFilled
                  ? 'border-emerald-400/45 focus:border-emerald-300'
                  : ''
            }`}
          />
          {isFilled && !isDuplicate && (
            <CheckCircle2
              aria-hidden="true"
              className="w-3.5 h-3.5 text-emerald-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
          )}
          {hasError && (
            <ShieldAlert
              aria-hidden="true"
              className="w-3.5 h-3.5 text-rose-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
          )}
        </div>

        {/* Campo de TAG con el "#" ya prefijado y fijo */}
        <div className="relative flex items-center">
          <span
            aria-hidden="true"
            className="absolute left-3 font-mono font-black text-brand-cream/80 select-none pointer-events-none"
          >
            #
          </span>
          <input
            name={`${prefix}_tag`}
            type="text"
            required={required}
            disabled={disabled}
            value={tag}
            onChange={(e) => setTag(e.target.value.replace(/#/g, '').replace(/\s+/g, ''))}
            placeholder="LAS"
            maxLength={6}
            className={`${INPUT_HUD} pl-7 font-mono ${
              hasError
                ? 'border-rose-400/70 focus:border-rose-400'
                : isFilled
                  ? 'border-emerald-400/45 focus:border-emerald-300'
                  : ''
            }`}
          />
        </div>

        {/* Selector de rango + re-escaneo manual */}
        <div className="flex items-center gap-1.5">
          {rankLocked && <input type="hidden" name={`${prefix}_rango`} value={rango} />}
          <select
            name={rankLocked ? undefined : `${prefix}_rango`}
            disabled={disabled || rankLocked}
            value={rango}
            onChange={(e) => setRango(e.target.value)}
            className={`w-full rounded px-2.5 py-2.5 text-xs font-mono border focus:outline-none transition-all disabled:opacity-90 ${getRankPillClass(
              rango
            )}`}
          >
            {RANK_OPTIONS.map((rank) => (
              <option key={rank} value={rank} className="bg-[#120708] text-brand-cream">
                {rank}
              </option>
            ))}
          </select>

          {!disabled && isFilled && (
            <button
              type="button"
              onClick={handleManualRescan}
              disabled={lookup.kind === 'loading'}
              title="Re-detectar ELO en Riot"
              aria-label="Re-detectar ELO en Riot"
              className="p-2.5 rounded border border-white/15 bg-black/50 hover:bg-brand-cream/10 hover:border-brand-cream/40 text-brand-cream-muted hover:text-brand-cream-bright transition-colors shrink-0 disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${lookup.kind === 'loading' ? 'animate-spin text-sky-300' : ''}`}
              />
            </button>
          )}
        </div>
      </div>

      {/* Estado de validación y autodetección de ELO */}
      {(isDuplicate || hasError || lookup.kind !== 'idle') && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[10px] font-mono">
          <div className="min-w-0">
            {isDuplicate ? (
              <span className="inline-flex items-center gap-1 text-rose-300 font-bold">
                <ShieldAlert className="w-3 h-3 shrink-0" />
                Riot ID duplicado dentro del equipo
              </span>
            ) : hasError ? (
              <span className="inline-flex items-center gap-1 text-rose-300">
                <ShieldAlert className="w-3 h-3 shrink-0" />
                {required
                  ? 'Completá Nick (mín. 2) y #TAG (2-6 caracteres)'
                  : 'Completá Nick y #TAG o dejá ambos vacíos'}
              </span>
            ) : null}
          </div>

          <div className="ml-auto flex items-center gap-1.5">
            {lookup.kind === 'loading' && (
              <span className="inline-flex items-center gap-1 text-sky-300">
                <Loader2 className="w-3 h-3 animate-spin" />
                Escaneando ELO en Riot...
              </span>
            )}
            {lookup.kind === 'found' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-950/75 border border-emerald-400/45 text-emerald-200 font-bold">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                {lookup.label}
              </span>
            )}
            {lookup.kind === 'unconfigured' && (
              <span className="text-brand-cream-muted/75">
                Auto-ELO pendiente de RIOT_API_KEY · Rango manual habilitado
              </span>
            )}
            {lookup.kind === 'error' && (
              <span className="inline-flex items-center gap-1 text-amber-300">
                <ShieldAlert className="w-3 h-3" />
                {lookup.msg}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
