import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function AdminTorneosPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>
}) {
  const { success, error } = await searchParams
  const params = new URLSearchParams({ tab: 'torneos' })
  if (success) params.set('success', success)
  if (error) params.set('error', error)
  redirect(`/admin?${params.toString()}`)
}
