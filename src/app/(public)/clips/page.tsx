import type { Metadata } from 'next'
import { ClipsWallSection } from '@/components/home/ClipsContestSection'
import { MOCK_APPROVED_CLIPS } from '@/lib/clips-data'

export const metadata: Metadata = {
  title: 'Muro de Clips | Punilla Deers Esports',
  description:
    'Muro de clips aprobados de la Copa PDE: YouTube Shorts de Nacho Flores y TikToks de @punilladears.',
}

export const dynamic = 'force-dynamic'

export default function ClipsPage() {
  return <ClipsWallSection clips={MOCK_APPROVED_CLIPS} />
}
