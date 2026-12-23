import { NextResponse, type NextRequest } from 'next/server'
import { lookupPlayerRankByRiotId } from '@/lib/services/riot'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const gameName = searchParams.get('gameName') || ''
  const tagLine = searchParams.get('tagLine') || ''

  const result = await lookupPlayerRankByRiotId(gameName, tagLine)
  return NextResponse.json(result)
}
