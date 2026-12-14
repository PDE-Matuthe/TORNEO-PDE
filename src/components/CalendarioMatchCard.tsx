'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronRight, Play, Radio } from 'lucide-react'
import type { PartidaConEquipos } from '@/types/database'
import { formatHoraAR } from '@/lib/format'
import { STREAM_CHANNEL_URL } from '@/lib/env'

interface CalendarioMatchCardProps {
  match: PartidaConEquipos
  isPast?: boolean
}

export function CalendarioMatchCard({ match, isPast = false }: CalendarioMatchCardProps) {
  const [revealed, setRevealed] = useState(false)

  const azulNombre = match.equipo_azul?.nombre || 'Por definir'
  const rojoNombre = match.equipo_rojo?.nombre || 'Por definir'
  const azulLogo = match.equipo_azul?.logo_url || '/images/default-team.svg'
  const rojoLogo = match.equipo_rojo?.logo_url || '/images/default-team.svg'

  const isLive = match.estado === 'EN_VIVO'
  const isAzulWinner = Boolean(match.ganador_id && match.ganador_id === match.equipo_azul_id)
  const isRojoWinner = Boolean(match.ganador_id && match.ganador_id === match.equipo_rojo_id)

  const scoreAzul = isAzulWinner ? 1 : 0
  const scoreRojo = isRojoWinner ? 1 : 0

  if (isPast) {
    return (
      <div className="relative bg-brand-surface border border-brand-border rounded-xl p-5 md:p-6 flex flex-col md:flex-row items-center justify-between gap-6 hover:border-brand-cream/60 transition-all">
        <div className="text-center md:text-left md:w-36 shrink-0 flex flex-col items-center md:items-start gap-2">
          <div>
            <div className="text-brand-cream-bright font-bold text-xs uppercase tracking-widest">
              Finalizado
            </div>
            <div className="text-brand-cream-muted font-mono text-sm">
              {formatHoraAR(match.fecha_partida)} hs
            </div>
          </div>
          {match.vod_url && (
            <a
              href={match.vod_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt text-[11px] font-black px-3 py-1 rounded transition"
            >
              <Play className="w-3 h-3" /> VER VOD
            </a>
          )}
        </div>

        <div className="flex-1 w-full flex items-center justify-center gap-4 md:gap-8">
          <div
            className={`flex-1 flex items-center justify-end gap-3 text-right transition-all ${
              revealed && isRojoWinner ? 'opacity-40 grayscale' : ''
            }`}
          >
            <span className="hidden md:block text-lg lg:text-xl font-black italic uppercase tracking-tight text-brand-cream-bright">
              {azulNombre}
            </span>
            <img src={azulLogo} alt={azulNombre} className="w-12 h-12 md:w-14 md:h-14 object-contain" />
          </div>

          <div className="min-w-[115px] flex items-center justify-center">
            {!revealed ? (
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt text-[11px] font-black uppercase tracking-widest px-4 py-2 rounded transition shadow"
              >
                Revelar
              </button>
            ) : (
              <div className="text-3xl font-black italic tracking-widest flex gap-3 items-center">
                <span className={isAzulWinner ? 'text-brand-cream-bright' : 'text-brand-cream-muted/50'}>
                  {scoreAzul}
                </span>
                <span className="text-brand-border text-xl">-</span>
                <span className={isRojoWinner ? 'text-brand-cream-bright' : 'text-brand-cream-muted/50'}>
                  {scoreRojo}
                </span>
              </div>
            )}
          </div>

          <div
            className={`flex-1 flex items-center justify-start gap-3 text-left transition-all ${
              revealed && isAzulWinner ? 'opacity-40 grayscale' : ''
            }`}
          >
            <img src={rojoLogo} alt={rojoNombre} className="w-12 h-12 md:w-14 md:h-14 object-contain" />
            <span className="hidden md:block text-lg lg:text-xl font-black italic uppercase tracking-tight text-brand-cream-bright">
              {rojoNombre}
            </span>
          </div>
        </div>

        <div className="md:w-32 flex justify-end">
          <Link
            href={`/partida/${match.id}`}
            className="text-brand-cream-muted hover:text-brand-cream-bright text-xs font-bold uppercase tracking-widest inline-flex items-center gap-1 group"
          >
            Detalles
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-brand-cream-bright" />
          </Link>
        </div>
      </div>
    )
  }

  const cardInner = (
    <div
      className={`relative bg-brand-surface border rounded-xl p-5 md:p-6 flex flex-col md:flex-row items-center justify-between gap-6 transition-all ${
        isLive
          ? 'border-brand-cream shadow-[0_0_25px_rgba(225,217,212,0.2)]'
          : 'border-brand-border hover:border-brand-cream/60'
      }`}
    >
      {isLive && (
        <span className="absolute -top-3 right-4 bg-brand-cream text-brand-surface-alt text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full flex items-center gap-1.5 animate-pulse shadow">
          <Radio className="w-3 h-3 text-brand-bg" /> EN VIVO — VER STREAM
        </span>
      )}

      <div className="text-center md:text-left min-w-[110px]">
        {isLive ? (
          <div className="text-xs font-black uppercase tracking-widest text-brand-cream-bright">
            Transmisión
          </div>
        ) : match.estado === 'FINALIZADO' ? (
          <div className="text-xs font-bold uppercase tracking-widest text-emerald-300">
            Finalizado
          </div>
        ) : (
          <>
            <div className="text-2xl md:text-3xl font-black text-brand-cream-bright italic font-mono">
              {formatHoraAR(match.fecha_partida)}
            </div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-brand-cream-muted">
              Hora AR
            </div>
          </>
        )}
      </div>

      <div className="flex-1 flex items-center justify-center gap-4 md:gap-8 w-full">
        <div className="flex items-center gap-3 text-right justify-end flex-1">
          <span className="text-base md:text-xl font-black text-brand-cream-bright italic uppercase tracking-tight">
            {azulNombre}
          </span>
          <img src={azulLogo} alt={azulNombre} className="w-12 h-12 md:w-14 md:h-14 object-contain" />
        </div>

        <span className="text-xl font-black text-brand-cream italic">VS</span>

        <div className="flex items-center gap-3 text-left justify-start flex-1">
          <img src={rojoLogo} alt={rojoNombre} className="w-12 h-12 md:w-14 md:h-14 object-contain" />
          <span className="text-base md:text-xl font-black text-brand-cream-bright italic uppercase tracking-tight">
            {rojoNombre}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="px-3 py-1 bg-brand-surface-alt border border-brand-border rounded text-xs font-bold text-brand-cream-muted uppercase tracking-widest">
          {match.fase_torneo}
        </span>
        <Link
          href={`/partida/${match.id}`}
          className="text-xs font-bold uppercase tracking-wider text-brand-cream hover:text-brand-cream-bright"
        >
          Ficha
        </Link>
      </div>
    </div>
  )

  if (isLive) {
    return (
      <a href={STREAM_CHANNEL_URL} target="_blank" rel="noreferrer" className="block">
        {cardInner}
      </a>
    )
  }

  return cardInner
}
