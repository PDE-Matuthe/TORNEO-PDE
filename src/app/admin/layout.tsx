import { redirect } from 'next/navigation'
import { isSupabaseConfigured } from '@/lib/env'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { AdminSidebar } from '@/components/AdminSidebar'
import { SetupNotice } from '@/components/SetupNotice'

export const dynamic = 'force-dynamic'

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen bg-brand-bg text-brand-gray p-6">
        <SetupNotice />
      </div>
    )
  }

  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = (await supabase?.auth.getUser()) ?? { data: { user: null } }

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-brand-bg text-brand-gray">
      <AdminSidebar />
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">{children}</main>
    </div>
  )
}
