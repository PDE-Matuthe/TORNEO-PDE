import type { Metadata } from 'next'
import { ClipsContestSection } from '@/components/home/ClipsContestSection'
import { MOCK_APPROVED_CLIPS } from '@/lib/clips-data'

export const metadata: Metadata = {
  title: 'Muro de Clips | Punilla Deers Esports',
  description:
    '¡Ganá $100.000 con un clip de la Copa PDE! Mirá el muro de clips aprobados de YouTube Shorts y TikTok y consultá las bases del concurso.',
}

export const dynamic = 'force-dynamic'

export default function ClipsPage() {
  return (
    <div className="min-h-screen bg-[#050203]">
      <ClipsContestSection clips={MOCK_APPROVED_CLIPS} />
    </div>
  )
}
