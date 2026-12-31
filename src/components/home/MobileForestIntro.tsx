'use client'

import { useEffect, useState } from 'react'

/**
 * Apertura cinematográfica liviana (~4s) solo para celulares y tablets (< 1024px):
 * inmersión CSS GPU por las siluetas del bosque hasta revelar la portada sin usar WebGL.
 */
export function MobileForestIntro() {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setVisible(false)
      return
    }

    const timer = window.setTimeout(() => {
      setVisible(false)
    }, 4050)

    return () => window.clearTimeout(timer)
  }, [])

  if (!visible) return null

  return (
    <div
      className="lg:hidden fixed inset-0 z-[60] bg-[#050203] overflow-hidden select-none animate-mfi-overlay"
      aria-hidden="true"
    >
      {/* Bruma radial carmesí del claro */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 62% at 50% 52%, rgba(124,18,22,0.58) 0%, rgba(56,8,10,0.32) 48%, rgba(5,2,3,0.98) 82%)',
        }}
      />

      {/* Haces de luz sutiles */}
      <div
        className="absolute -top-20 left-1/2 -translate-x-1/2 w-48 h-[120vh] blur-2xl"
        style={{
          background:
            'linear-gradient(to bottom, rgba(245,240,235,0.14) 0%, rgba(225,217,212,0.04) 55%, transparent 100%)',
        }}
      />

      {/* Horizonte lejano de pinos */}
      <div className="absolute inset-x-0 bottom-0 h-[62vh] origin-bottom will-change-transform animate-mfi-far">
        <svg
          viewBox="0 0 1440 520"
          preserveAspectRatio="xMidYMax slice"
          className="w-full h-full"
        >
          <path
            d="M0,520 L0,330 L35,285 L52,315 L78,245 L104,295 L130,210 L158,280 L185,235 L212,292 L245,195 L278,278 L312,228 L345,288 L378,205 L408,268 L442,225 L476,282 L515,248 L552,295 L592,262 L630,308 L675,274 L720,315 L765,274 L810,308 L848,262 L888,295 L925,248 L964,282 L998,225 L1032,268 L1062,205 L1095,288 L1128,228 L1162,278 L1195,195 L1228,292 L1255,235 L1282,280 L1310,210 L1336,295 L1362,245 L1388,315 L1405,285 L1440,330 L1440,520 Z"
            fill="#1f0609"
          />
        </svg>
      </div>

      {/* Emblema del ciervo en el claro */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="flex flex-col items-center gap-5 animate-mfi-stag will-change-transform">
          <img
            src="/images/ciervo-crest.png"
            alt=""
            draggable={false}
            className="w-40 sm:w-52 h-auto object-contain drop-shadow-[0_0_38px_rgba(245,240,235,0.4)]"
          />
        </div>
      </div>

      {/* Leyenda breve */}
      <div className="absolute inset-x-0 top-[20%] flex flex-col items-center text-center px-4 animate-mfi-caption">
        <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.38em] text-brand-cream-muted">
          PUNILLA // TERRITORIO DEL CIERVO
        </span>
        <span className="mt-2 font-display text-2xl sm:text-3xl uppercase tracking-[0.14em] text-brand-cream-bright drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]">
          TORNEO PDE
        </span>
      </div>

      {/* Arboleda media izquierda / derecha */}
      <div className="absolute inset-y-0 left-0 w-[60%] origin-bottom-left will-change-transform animate-mfi-mid-l">
        <svg viewBox="0 0 800 900" preserveAspectRatio="xMinYMax slice" className="w-full h-full">
          <path
            d="M0,900 L0,110 L42,210 L18,220 L86,330 L42,340 L125,470 L70,480 L168,610 L115,620 L198,740 L230,420 L275,540 L242,550 L318,680 L282,690 L358,810 L385,520 L432,630 L398,640 L478,765 L446,775 L540,900 Z"
            fill="#0d0204"
          />
        </svg>
      </div>
      <div className="absolute inset-y-0 right-0 w-[60%] origin-bottom-right will-change-transform animate-mfi-mid-r">
        <svg viewBox="0 0 800 900" preserveAspectRatio="xMaxYMax slice" className="w-full h-full">
          <path
            d="M800,900 L800,110 L758,210 L782,220 L714,330 L758,340 L675,470 L730,480 L632,610 L685,620 L602,740 L570,420 L525,540 L558,550 L482,680 L518,690 L442,810 L415,520 L368,630 L402,640 L322,765 L354,775 L260,900 Z"
            fill="#0d0204"
          />
        </svg>
      </div>

      {/* Primer plano que se abre de par en par */}
      <div className="absolute inset-y-0 left-0 w-[56%] origin-left will-change-transform animate-mfi-near-l">
        <svg viewBox="0 0 720 900" preserveAspectRatio="xMinYMid slice" className="w-full h-full">
          <path
            d="M0,0 L460,0 L355,68 L410,92 L285,152 L338,184 L215,248 L258,284 L132,336 L175,380 L76,430 L0,470 Z"
            fill="#050203"
          />
          <path
            d="M0,900 L0,0 L92,0 L118,360 L192,290 L155,440 L252,375 L204,530 L318,468 L262,625 L388,575 L322,725 L455,695 L388,835 L495,900 Z"
            fill="#050203"
          />
        </svg>
      </div>
      <div className="absolute inset-y-0 right-0 w-[56%] origin-right will-change-transform animate-mfi-near-r">
        <svg viewBox="0 0 720 900" preserveAspectRatio="xMaxYMid slice" className="w-full h-full">
          <path
            d="M720,0 L260,0 L365,68 L310,92 L435,152 L382,184 L505,248 L462,284 L588,336 L545,380 L644,430 L720,470 Z"
            fill="#050203"
          />
          <path
            d="M720,900 L720,0 L628,0 L602,360 L528,290 L565,440 L468,375 L516,530 L402,468 L458,625 L332,575 L398,725 L265,695 L332,835 L225,900 Z"
            fill="#050203"
          />
        </svg>
      </div>

      {/* Niebla baja */}
      <div
        className="absolute inset-x-0 bottom-0 h-[38vh]"
        style={{
          background:
            'linear-gradient(to top, rgba(5,2,3,0.96) 0%, rgba(71,10,11,0.34) 50%, transparent 100%)',
        }}
      />

      {/* Botón discreto para saltar */}
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="fixed bottom-5 right-5 z-10 bg-black/60 hover:bg-brand-cream text-brand-cream hover:text-brand-surface-alt border border-brand-cream/30 px-3 py-1.5 clip-slash-sm font-mono text-[10px] font-bold uppercase tracking-widest transition-colors"
      >
        Saltar
      </button>
    </div>
  )
}
