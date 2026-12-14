import { notFound } from 'next/navigation'
import { getTorneoById } from '@/lib/queries/torneos'
import { getPartidasByTorneo } from '@/lib/queries/partidas'
import { CalendarioContent } from '@/components/CalendarioContent'

export const dynamic = 'force-dynamic'

export default async function TorneoCalendarioPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const torneo = await getTorneoById(id)
  if (!torneo) notFound()

  const partidas = await getPartidasByTorneo(id)
  return <CalendarioContent torneoNombre={torneo.nombre} partidas={partidas} />
}
