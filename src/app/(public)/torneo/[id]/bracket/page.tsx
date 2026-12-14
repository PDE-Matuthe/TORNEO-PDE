import { notFound } from 'next/navigation'
import { getTorneoById } from '@/lib/queries/torneos'
import { getPartidasBracket } from '@/lib/queries/partidas'
import { BracketView } from '@/components/BracketView'

export const dynamic = 'force-dynamic'

export default async function TorneoBracketPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const torneo = await getTorneoById(id)
  if (!torneo) notFound()

  const partidas = await getPartidasBracket(id)
  return <BracketView partidas={partidas} torneoNombre={torneo.nombre} />
}
