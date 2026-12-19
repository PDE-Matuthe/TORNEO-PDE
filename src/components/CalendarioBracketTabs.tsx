'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Calendar, GitFork } from 'lucide-react'

export type CalendarioVista = 'calendario' | 'bracket'

interface CalendarioBracketTabsProps {
  initialVista: CalendarioVista
  torneoNombre?: string | null
  calendarioContent: React.ReactNode
  bracketContent: React.ReactNode
}

export function CalendarioBracketTabs({
  initialVista,
  torneoNombre,
  calendarioContent,
  bracketContent,
}: CalendarioBracketTabsProps) {
  const router = useRouter()
  const [vista, setVista] = useState<CalendarioVista>(initialVista)

  useEffect(() => {
    setVista(initialVista)
  }, [initialVista])

  function handleSelectVista(nextVista: CalendarioVista) {
    if (nextVista === vista) return
    setVista(nextVista)
    router.replace(nextVista === 'bracket' ? '/calendario?vista=bracket' : '/calendario', {
      scroll: false,
    })
  }

  return (
    <div className="bg-brand-obsidian min-h-screen">
      <div className="relative overflow-hidden bg-gradient-to-b from-brand-bg/35 via-brand-obsidian to-brand-obsidian bg-grid-pde border-b border-white/10">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-cream/50 to-transparent animate-glow-line" />
        <div className="max-w-5xl mx-auto px-4 pt-12 pb-8 text-center animate-slash-in">
          <h1 className="text-4xl md:text-6xl font-black text-brand-cream-bright uppercase italic tracking-tighter">
            Calendario &amp; Bracket
          </h1>
          <p className="text-brand-cream-muted text-xs sm:text-sm mt-2 font-bold tracking-widest uppercase">
            {torneoNombre || 'Sin torneo activo'}
          </p>

          <div
            role="tablist"
            aria-label="Vistas de torneo"
            className="mt-7 inline-flex items-center p-1.5 bg-[#181011] border border-white/10 rounded-xl gap-1.5 shadow-lg"
          >
            <button
              type="button"
              role="tab"
              aria-selected={vista === 'calendario'}
              onClick={() => handleSelectVista('calendario')}
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest inline-flex items-center gap-2 transition-all duration-300 ${
                vista === 'calendario'
                  ? 'bg-brand-cream text-brand-surface-alt shadow'
                  : 'text-brand-cream-muted hover:text-brand-cream-bright hover:bg-white/5'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Calendario</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={vista === 'bracket'}
              onClick={() => handleSelectVista('bracket')}
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest inline-flex items-center gap-2 transition-all duration-300 ${
                vista === 'bracket'
                  ? 'bg-brand-cream text-brand-surface-alt shadow'
                  : 'text-brand-cream-muted hover:text-brand-cream-bright hover:bg-white/5'
              }`}
            >
              <GitFork className="w-4 h-4" />
              <span>Bracket</span>
            </button>
          </div>
        </div>
      </div>

      <div key={vista} className="animate-slash-in pt-4">
        {vista === 'calendario' ? calendarioContent : bracketContent}
      </div>
    </div>
  )
}
