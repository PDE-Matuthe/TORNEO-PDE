import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function AdminPartidasPage({
  searchParams,
}: {
  searchParams: Promise<{
    torneo?: string
    fase?: string
    success?: string
    error?: string
  }>
}) {
  const { torneo, fase, success, error } = await searchParams
  const params = new URLSearchParams({ tab: 'partidas' })
  if (torneo) params.set('torneo', torneo)
  if (fase) params.set('fase', fase)
  if (success) params.set('success', success)
  if (error) params.set('error', error)
  redirect(`/admin?${params.toString()}`)
}
