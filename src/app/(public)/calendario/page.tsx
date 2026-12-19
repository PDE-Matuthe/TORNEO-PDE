import { getTorneoActivo } from '@/lib/queries/torneos'
import { getPartidasBracket, getPartidasByTorneo } from '@/lib/queries/partidas'
import { CalendarioContent } from '@/components/CalendarioContent'
import { BracketView } from '@/components/BracketView'
import {
  CalendarioBracketTabs,
  type CalendarioVista,
} from '@/components/CalendarioBracketTabs'

export const dynamic = 'force-dynamic'

export default async function CalendarioPage({
  searchParams,
}: {
  searchParams: Promise<{ vista?: string }>
}) {
  const { vista } = await searchParams
  const initialVista: CalendarioVista =
    vista === 'bracket' || vista === 'predicciones' ? 'bracket' : 'calendario'

  const torneo = await getTorneoActivo()
  const [partidasCalendario, partidasBracket] = torneo
    ? await Promise.all([
        getPartidasByTorneo(torneo.id),
        getPartidasBracket(torneo.id),
      ])
    : [[], []]

  return (
    <CalendarioBracketTabs
      initialVista={initialVista}
      torneoNombre={torneo?.nombre}
      calendarioContent={
        <CalendarioContent
          torneoNombre={torneo?.nombre}
          partidas={partidasCalendario}
          embedded
        />
      }
      bracketContent={
        <BracketView
          partidas={partidasBracket}
          torneoNombre={torneo?.nombre}
          embedded
        />
      }
    />
  )
}
