import type { Metadata } from 'next'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getApprovedClipsFromDb } from '@/actions/clips'
import { MOCK_APPROVED_CLIPS } from '@/lib/clips-data'
import { ClipsWallSection } from '@/components/home/ClipsContestSection'
import { SubmitClipForm } from '@/components/clips/SubmitClipForm'

export const metadata: Metadata = {
  title: 'Muro de Clips | Punilla Deers Esports',
  description:
    'Muro de clips aprobados de la Copa PDE: YouTube Shorts de Nacho Flores y TikToks de @punilladears.',
}

export const dynamic = 'force-dynamic'

export default async function ClipsPage() {
  const supabase = await createSupabaseServerClient()
  const [userRes, dbApprovedClips] = await Promise.all([
    supabase?.auth.getUser() ?? Promise.resolve({ data: { user: null } }),
    getApprovedClipsFromDb(),
  ])

  const user = userRes.data.user
  const meta = user?.user_metadata ?? {}
  const defaultHandle =
    typeof meta.nombre === 'string' && meta.nombre.trim()
      ? `@${meta.nombre.trim().replace(/^@/, '')}`
      : user?.email
        ? `@${user.email.split('@')[0]}`
        : ''

  const allClips = [...dbApprovedClips, ...MOCK_APPROVED_CLIPS]

  return (
    <ClipsWallSection
      clips={allClips}
      submitSlot={
        <SubmitClipForm
          isAuthenticated={Boolean(user)}
          defaultHandle={defaultHandle}
        />
      }
    />
  )
}
