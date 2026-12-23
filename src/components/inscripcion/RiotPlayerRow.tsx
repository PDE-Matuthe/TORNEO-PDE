'use client'

import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, Loader2, ShieldAlert } from 'lucide-react'
import {
  RANK_OPTIONS,
  ROLE_OPTIONS,
  type RolJuego,
} from '@/lib/inscripciones-constants'

interface RiotPlayerRowProps {
  prefix: string
  placeholder: string
  required?: boolean
  disabled?: boolean
  defaultRol: RolJuego
  defaultGameName: string
  defaultTag: string
  defaultRango: string
  onValidityChange?: (valid: boolean) => void
}

type LookupState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'found'; label: string }
  | { kind: 'unconfigured' }
  | { kind: 'error'; msg: string }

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
  onValidityChange,
}: RiotPlayerRowProps) {
  const [gameName, setGameName] = useState(defaultGameName)
  const [tag, setTag] = useState(defaultTag.replace(/^#+/, ''))
  const [rango, setRango] = useState(defaultRango || 'Unranked')
  const [lookup, setLookup] = useState<LookupState>({ kind: 'idle' })
  const lastQueryRef = useRef<string>('')

  const isFilled = gameName.trim().length >= 2 && tag.trim().length >= 2

  useEffect(() => {
    onValidityChange?.(isFilled)
  }, [isFilled, onValidityChange])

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

    const timer = window.setTimeout(async () => {
      lastQueryRef.current = queryKey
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
    }, 750)

    return () => window.clearTimeout(timer)
  }, [gameName, tag, disabled])

  return (
    <div
      className={`p-3 rounded border transition-colors space-y-1.5 ${
        isFilled
          ? 'bg-brand-cream/[0.06] border-brand-cream/35'
          : 'bg-black/35 border-white/10'
      }`}
    >
      <div className="grid grid-cols-1 md:grid-cols-[118px_1fr_118px_165px] gap-2.5 items-center">
        <select
          name={`${prefix}_rol`}
          disabled={disabled}
          defaultValue={defaultRol}
          className={`${SELECT_HUD} uppercase`}
        >
          {ROLE_OPTIONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        <input
          name={`${prefix}_game`}
          type="text"
          required={required}
          disabled={disabled}
          value={gameName}
          onChange={(e) => setGameName(e.target.value)}
          placeholder={placeholder}
          className={INPUT_HUD}
        />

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
            className={`${INPUT_HUD} pl-7 font-mono`}
          />
        </div>

        <select
          name={`${prefix}_rango`}
          disabled={disabled}
          value={rango}
          onChange={(e) => setRango(e.target.value)}
          className={SELECT_HUD}
        >
          {RANK_OPTIONS.map((rank) => (
            <option key={rank} value={rank}>
              {rank}
            </option>
          ))}
        </select>
      </div>

      {/* Estado de autodetección de ELO */}
      {lookup.kind !== 'idle' && (
        <div className="flex items-center justify-end gap-1.5 pr-1 text-[10px] font-mono">
          {lookup.kind === 'loading' && (
            <span className="inline-flex items-center gap-1 text-brand-cream-muted">
              <Loader2 className="w-3 h-3 animate-spin" />
              Buscando ELO en Riot...
            </span>
          )}
          {lookup.kind === 'found' && (
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <CheckCircle2 className="w-3 h-3" />
              Detectado: {lookup.label}
            </span>
          )}
          {lookup.kind === 'unconfigured' && (
            <span className="text-brand-cream-muted/70">
              Detección automática pendiente de RIOT_API_KEY (podés elegir el rango manual)
            </span>
          )}
          {lookup.kind === 'error' && (
            <span className="inline-flex items-center gap-1 text-amber-300">
              <ShieldAlert className="w-3 h-3" />
              {lookup.msg}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
