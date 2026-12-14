'use client'

import type { RefObject } from 'react'

export interface ForestIntroRefs {
  farPinesRef: RefObject<HTMLDivElement | null>
  mistRef: RefObject<HTMLDivElement | null>
  stagCrestRef: RefObject<HTMLDivElement | null>
  midLeftRef: RefObject<HTMLDivElement | null>
  midRightRef: RefObject<HTMLDivElement | null>
  captionRef: RefObject<HTMLDivElement | null>
  nearLeftRef: RefObject<HTMLDivElement | null>
  nearRightRef: RefObject<HTMLDivElement | null>
  frontMistRef: RefObject<HTMLDivElement | null>
}

const CLEARING_EMBERS = [
  { left: '24%', top: '62%', size: 'w-1 h-1', color: 'bg-brand-cream-bright/70', delay: '0s' },
  { left: '31%', top: '48%', size: 'w-1.5 h-1.5', color: 'bg-red-400/70', delay: '0.4s' },
  { left: '37%', top: '70%', size: 'w-1 h-1', color: 'bg-brand-cream-bright/70', delay: '0.9s' },
  { left: '42%', top: '38%', size: 'w-1 h-1', color: 'bg-brand-cream-bright/70', delay: '1.3s' },
  { left: '46%', top: '57%', size: 'w-1.5 h-1.5', color: 'bg-red-400/70', delay: '0.2s' },
  { left: '50%', top: '31%', size: 'w-1 h-1', color: 'bg-brand-cream-bright/70', delay: '0.7s' },
  { left: '54%', top: '64%', size: 'w-1 h-1', color: 'bg-brand-cream-bright/70', delay: '1.1s' },
  { left: '58%', top: '42%', size: 'w-1.5 h-1.5', color: 'bg-red-400/70', delay: '1.6s' },
  { left: '63%', top: '55%', size: 'w-1 h-1', color: 'bg-brand-cream-bright/70', delay: '0.5s' },
  { left: '68%', top: '68%', size: 'w-1.5 h-1.5', color: 'bg-red-400/70', delay: '1.4s' },
  { left: '72%', top: '45%', size: 'w-1 h-1', color: 'bg-brand-cream-bright/70', delay: '0.8s' },
  { left: '76%', top: '60%', size: 'w-1 h-1', color: 'bg-brand-cream-bright/70', delay: '1.8s' },
]

export function ForestBackdropLayers({ refs }: { refs: ForestIntroRefs }) {
  return (
    <div className="absolute inset-0 z-[5] pointer-events-none select-none overflow-hidden">
      {/* Bruma radial del claro, haces volumétricos y luciérnagas/brasas */}
      <div
        ref={refs.mistRef}
        style={{ opacity: 1 }}
        className="absolute inset-0 will-change-[opacity]"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 58% at 50% 56%, rgba(116,20,21,0.52) 0%, rgba(71,10,11,0.28) 44%, transparent 74%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(245,240,235,0.16), transparent 36%)',
          }}
        />

        {/* Haces de luz diagonal filtrándose entre las copas */}
        <div
          className="absolute -top-24 left-[30%] w-28 sm:w-40 h-[120vh] blur-xl origin-top -rotate-[18deg]"
          style={{
            background:
              'linear-gradient(to bottom, rgba(245,240,235,0.10) 0%, rgba(245,240,235,0.03) 55%, transparent 100%)',
          }}
        />
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-36 sm:w-52 h-[120vh] blur-xl origin-top"
          style={{
            background:
              'linear-gradient(to bottom, rgba(245,240,235,0.10) 0%, rgba(225,217,212,0.04) 52%, transparent 100%)',
          }}
        />
        <div
          className="absolute -top-24 right-[28%] w-28 sm:w-40 h-[120vh] blur-xl origin-top rotate-[16deg]"
          style={{
            background:
              'linear-gradient(to bottom, rgba(245,240,235,0.10) 0%, rgba(245,240,235,0.03) 55%, transparent 100%)',
          }}
        />

        {/* Luciérnagas / brasas en el claro */}
        {CLEARING_EMBERS.map((ember, idx) => (
          <span
            key={idx}
            style={{ left: ember.left, top: ember.top, animationDelay: ember.delay }}
            className={`absolute rounded-full ${ember.size} ${ember.color} animate-pulse shadow-[0_0_10px_rgba(245,240,235,0.5)]`}
          />
        ))}
      </div>

      {/* Horizonte lejano de pinos */}
      <div
        ref={refs.farPinesRef}
        style={{ opacity: 0.96 }}
        className="absolute inset-x-0 bottom-0 h-[58vh] origin-bottom will-change-[transform,opacity]"
      >
        <svg
          viewBox="0 0 1440 520"
          preserveAspectRatio="xMidYMax slice"
          className="w-full h-full"
          aria-hidden="true"
        >
          <path
            d="M0,520 L0,330 L35,285 L52,315 L78,245 L104,295 L130,210 L158,280 L185,235 L212,292 L245,195 L278,278 L312,228 L345,288 L378,205 L408,268 L442,225 L476,282 L515,248 L552,295 L592,262 L630,308 L675,274 L720,315 L765,274 L810,308 L848,262 L888,295 L925,248 L964,282 L998,225 L1032,268 L1062,205 L1095,288 L1128,228 L1162,278 L1195,195 L1228,292 L1255,235 L1282,280 L1310,210 L1336,295 L1362,245 L1388,315 L1405,285 L1440,330 L1440,520 Z"
            fill="#24080b"
            opacity="0.7"
          />
          <path
            d="M0,520 L0,360 L28,310 L58,348 L92,255 L122,330 L156,225 L192,318 L228,248 L264,332 L302,212 L342,320 L380,242 L418,325 L458,236 L498,312 L536,272 L578,334 L622,294 L668,342 L720,350 L772,342 L818,294 L862,334 L904,272 L942,312 L982,236 L1022,325 L1060,242 L1098,320 L1138,212 L1176,332 L1212,248 L1248,318 L1284,225 L1318,330 L1348,255 L1382,348 L1412,310 L1440,360 L1440,520 Z"
            fill="#160507"
          />
        </svg>
      </div>

      {/* Emblema espectral del Ciervo en el claro */}
      <div
        ref={refs.stagCrestRef}
        style={{ opacity: 0.72 }}
        className="absolute inset-0 flex items-center justify-center will-change-[transform,opacity]"
      >
        <div
          className="relative flex items-center justify-center p-10 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(225,217,212,0.16) 0%, rgba(116,20,21,0.18) 45%, transparent 72%)',
          }}
        >
          <img
            src="/images/ciervo-crest.png"
            alt=""
            draggable={false}
            className="w-48 sm:w-64 md:w-72 h-auto object-contain drop-shadow-[0_0_45px_rgba(225,217,212,0.35)]"
          />
        </div>
      </div>

      {/* Arboleda media izquierda */}
      <div
        ref={refs.midLeftRef}
        style={{ opacity: 1 }}
        className="absolute inset-y-0 left-0 w-[56%] origin-bottom-left will-change-[transform,opacity]"
      >
        <svg
          viewBox="0 0 800 900"
          preserveAspectRatio="xMinYMax slice"
          className="w-full h-full"
          aria-hidden="true"
        >
          <path
            d="M0,900 L0,110 L42,210 L18,220 L86,330 L42,340 L125,470 L70,480 L168,610 L115,620 L198,740 L230,420 L275,540 L242,550 L318,680 L282,690 L358,810 L385,520 L432,630 L398,640 L478,765 L446,775 L540,900 Z"
            fill="#0c0204"
          />
          <path
            d="M140,900 L188,240 L218,340 L195,348 L248,465 L212,475 L278,600 L238,610 L315,745 L278,755 L360,900 Z"
            fill="#0c0204"
          />
        </svg>
      </div>

      {/* Arboleda media derecha */}
      <div
        ref={refs.midRightRef}
        style={{ opacity: 1 }}
        className="absolute inset-y-0 right-0 w-[56%] origin-bottom-right will-change-[transform,opacity]"
      >
        <svg
          viewBox="0 0 800 900"
          preserveAspectRatio="xMaxYMax slice"
          className="w-full h-full"
          aria-hidden="true"
        >
          <path
            d="M800,900 L800,110 L758,210 L782,220 L714,330 L758,340 L675,470 L730,480 L632,610 L685,620 L602,740 L570,420 L525,540 L558,550 L482,680 L518,690 L442,810 L415,520 L368,630 L402,640 L322,765 L354,775 L260,900 Z"
            fill="#0c0204"
          />
          <path
            d="M660,900 L612,240 L582,340 L605,348 L552,465 L588,475 L522,600 L562,610 L485,745 L522,755 L440,900 Z"
            fill="#0c0204"
          />
        </svg>
      </div>

      {/* Leyenda del claro del bosque */}
      <div
        ref={refs.captionRef}
        style={{ opacity: 1 }}
        className="absolute inset-x-0 top-[16%] sm:top-[18%] flex flex-col items-center text-center px-4 will-change-[transform,opacity]"
      >
        <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.42em] text-brand-cream-muted">
          PUNILLA // TERRITORIO DEL CIERVO
        </span>
        <h2 className="mt-2 font-display text-2xl sm:text-4xl uppercase tracking-[0.14em] text-brand-cream-bright/90 drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]">
          ADÉNTRATE EN EL BOSQUE
        </h2>
      </div>
    </div>
  )
}

export function ForestForegroundLayers({ refs }: { refs: ForestIntroRefs }) {
  return (
    <div className="absolute inset-0 z-[15] pointer-events-none select-none overflow-hidden">
      {/* Primer plano izquierdo: troncos y ramas colgantes */}
      <div
        ref={refs.nearLeftRef}
        style={{ opacity: 1 }}
        className="absolute inset-y-0 left-0 w-[52%] origin-left will-change-[transform,opacity]"
      >
        <svg
          viewBox="0 0 720 900"
          preserveAspectRatio="xMinYMid slice"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Ramas superiores colgantes */}
          <path
            d="M0,0 L460,0 L355,68 L410,92 L285,152 L338,184 L215,248 L258,284 L132,336 L175,380 L76,430 L0,470 Z"
            fill="#050203"
          />
          {/* Tronco principal izquierdo y coníferas bajas */}
          <path
            d="M0,900 L0,0 L92,0 L118,360 L192,290 L155,440 L252,375 L204,530 L318,468 L262,625 L388,575 L322,725 L455,695 L388,835 L495,900 Z"
            fill="#050203"
          />
        </svg>
      </div>

      {/* Primer plano derecho: troncos y ramas colgantes */}
      <div
        ref={refs.nearRightRef}
        style={{ opacity: 1 }}
        className="absolute inset-y-0 right-0 w-[52%] origin-right will-change-[transform,opacity]"
      >
        <svg
          viewBox="0 0 720 900"
          preserveAspectRatio="xMaxYMid slice"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Ramas superiores colgantes */}
          <path
            d="M720,0 L260,0 L365,68 L310,92 L435,152 L382,184 L505,248 L462,284 L588,336 L545,380 L644,430 L720,470 Z"
            fill="#050203"
          />
          {/* Tronco principal derecho y coníferas bajas */}
          <path
            d="M720,900 L720,0 L628,0 L602,360 L528,290 L565,440 L468,375 L516,530 L402,468 L458,625 L332,575 L398,725 L265,695 L332,835 L225,900 Z"
            fill="#050203"
          />
        </svg>
      </div>

      {/* Niebla baja frontal que se abre cuando emerge el trofeo */}
      <div
        ref={refs.frontMistRef}
        style={{
          opacity: 0.88,
          background:
            'linear-gradient(to top, rgba(16,3,5,0.92) 0%, rgba(71,10,11,0.38) 48%, transparent 100%)',
        }}
        className="absolute inset-x-0 bottom-0 h-[44vh] origin-bottom will-change-[transform,opacity]"
      />
    </div>
  )
}
