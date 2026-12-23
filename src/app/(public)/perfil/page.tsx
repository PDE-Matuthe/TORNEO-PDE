import Link from 'next/link'
import { redirect } from 'next/navigation'
import { LayoutDashboard } from 'lucide-react'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { isAdminUser } from '@/lib/local-db/auth-constants'
import { PerfilForm } from './PerfilForm'

export const dynamic = 'force-dynamic'

export default async function PerfilPage() {
  const supabase = await createSupabaseServerClient()
  if (!supabase) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-24 text-center text-brand-cream">
        Configuración de Supabase pendiente.
      </main>
    )
  }

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login?redirectTo=/perfil')
  }

  const meta = user.user_metadata ?? {}
  const initialNombre =
    typeof meta.nombre === 'string' && meta.nombre.trim()
      ? meta.nombre.trim()
      : user.email
        ? user.email.split('@')[0]
        : 'Capitán'
  const initialRiotId = typeof meta.riot_id === 'string' ? meta.riot_id : ''
  const initialAvatarUrl =
    typeof meta.avatar_url === 'string' && meta.avatar_url.trim()
      ? meta.avatar_url.trim()
      : typeof meta.picture === 'string'
        ? meta.picture
        : ''
  const admin = isAdminUser(user)

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-28 pb-20 space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-brand-border pb-6">
        <div className="space-y-1">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-brand-cream-muted">
            Personalización de cuenta
          </p>
          <h1 className="font-display text-4xl sm:text-5xl uppercase text-brand-cream-bright leading-none">
            Mi Perfil
          </h1>
        </div>

        {admin && (
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 px-4 py-2 bg-brand-surface-alt hover:bg-brand-cream hover:text-brand-surface-alt border border-brand-cream/40 text-xs font-mono font-bold uppercase tracking-wider text-brand-cream-bright clip-slash-sm transition-colors"
          >
            <LayoutDashboard className="w-4 h-4" />
            Ir al Panel Admin
          </Link>
        )}
      </header>

      <PerfilForm
        email={user.email || ''}
        initialNombre={initialNombre}
        initialRiotId={initialRiotId}
        initialAvatarUrl={initialAvatarUrl}
        isAdmin={admin}
      />
    </main>
  )
}
