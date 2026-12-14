import { getTorneoActivo } from '@/lib/queries/torneos'
import { getPartidasByTorneo } from '@/lib/queries/partidas'
import { CalendarioContent } from '@/components/CalendarioContent'

export const dynamic = 'force-dynamic'

export default async function CalendarioPage() {
  const torneo = await getTorneoActivo()
  const partidas = torneo ? await getPartidasByTorneo(torneo.id) : []

  return <CalendarioContent torneoNombre={torneo?.nombre} partidas={partidas} />
}
