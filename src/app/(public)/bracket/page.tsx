import { getTorneoActivo } from '@/lib/queries/torneos'
import { getPartidasBracket } from '@/lib/queries/partidas'
import { BracketView } from '@/components/BracketView'

export const dynamic = 'force-dynamic'

export default async function BracketPage() {
  const torneo = await getTorneoActivo()
  const partidas = torneo ? await getPartidasBracket(torneo.id) : []

  return <BracketView partidas={partidas} torneoNombre={torneo?.nombre} />
}
