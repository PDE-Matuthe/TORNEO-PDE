import { NextResponse } from 'next/server'
import { getTorneoActivo } from '@/lib/queries/torneos'
import { getMVPRanking } from '@/lib/queries/estadisticas'

export const dynamic = 'force-dynamic'

export async function GET() {
  const torneo = await getTorneoActivo()
  const ranking = torneo ? await getMVPRanking(torneo.id) : []

  return NextResponse.json(
    {
      torneoNombre: torneo?.nombre ?? null,
      ranking,
      updatedAt: new Date().toISOString(),
    },
    {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    }
  )
}
