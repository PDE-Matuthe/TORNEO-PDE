import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { isDatabaseConfigured } from '@/lib/env'
import { isAdminUser } from '@/lib/local-db/auth-constants'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getTorneoActivo } from '@/lib/queries/torneos'
import { getAllClipsFromDb } from '@/actions/clips'
import { AdminSidebar } from '@/components/AdminSidebar'
import { SetupNotice } from '@/components/SetupNotice'

export const dynamic = 'force-dynamic'

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  if (!isDatabaseConfigured()) {
    return (
      <div className="min-h-screen bg-[#050203] text-brand-cream p-6">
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

  if (!isAdminUser(user)) {
    redirect('/')
  }

  const [torneoActivo, allClips] = await Promise.all([
    getTorneoActivo(),
    getAllClipsFromDb(),
  ])
  const pendingClips = allClips.filter((c) => c.estado === 'PENDIENTE').length
  let pendingInscripciones = 0
  let paidPendingInscripciones = 0

  if (supabase && torneoActivo) {
    const { data: inscRows } = await supabase
      .from('inscripciones')
      .select('estado, pagado_at, mp_payment_id')
      .eq('torneo_id', torneoActivo.id)
      .eq('estado', 'PENDIENTE')

    const rows = inscRows ?? []
    pendingInscripciones = rows.length
    paidPendingInscripciones = rows.filter(
      (r) => Boolean(r.pagado_at || r.mp_payment_id)
    ).length
  }

  const meta = user.user_metadata ?? {}
  const adminName =
    typeof meta.nombre === 'string' && meta.nombre.trim()
      ? meta.nombre.trim()
      : user.email?.split('@')[0] || 'Admin PDE'

  return (
    <div className="relative min-h-screen flex flex-col md:flex-row bg-[#050203] text-brand-cream overflow-x-clip">
      {/* Atmósfera HUD nocturna unificada */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 55% at 18% 12%, rgba(124,18,22,0.36) 0%, rgba(56,8,10,0.18) 44%, rgba(5,2,3,0.98) 80%)',
          }}
        />
        <div className="absolute inset-0 bg-grid-pde opacity-30" />
        <div
          className="absolute -top-24 right-[10%] w-64 h-[100vh] blur-3xl origin-top rotate-[12deg]"
          style={{
            background:
              'linear-gradient(to bottom, rgba(180,24,30,0.11) 0%, rgba(116,20,21,0.03) 55%, transparent 100%)',
          }}
        />
      </div>

      <Suspense
        fallback={
          <aside className="w-full md:w-[268px] md:min-h-screen bg-[#0b0405]/92 border-b md:border-b-0 md:border-r border-white/10 shrink-0" />
        }
      >
        <AdminSidebar
          pendingInscripciones={pendingInscripciones}
          paidPendingInscripciones={paidPendingInscripciones}
          pendingClips={pendingClips}
          adminName={adminName}
          torneoNombre={torneoActivo?.nombre ?? null}
        />
      </Suspense>

      <main className="relative z-10 flex-1 p-5 sm:p-6 md:p-8 overflow-y-auto min-w-0">
        {children}
      </main>
    </div>
  )
}
