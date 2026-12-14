import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { isSupabaseConfigured } from '@/lib/env'
import { SetupNotice } from '@/components/SetupNotice'
import { LoginForm } from './LoginForm'

export const dynamic = 'force-dynamic'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string }>
}) {
  const { redirectTo } = await searchParams
  const configured = isSupabaseConfigured()

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col items-center justify-center px-4 py-12">
      {!configured && <SetupNotice />}

      <div className="w-full max-w-md bg-brand-surface border border-brand-border rounded-2xl p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <img
            src="/images/logo-pde.jpg"
            alt="Torneo PDE"
            className="w-20 h-20 rounded-xl object-cover mx-auto border border-brand-cream/30 shadow-lg"
          />
          <h1 className="text-2xl font-black italic uppercase tracking-tight text-brand-cream-bright">
            Acceso Administrador
          </h1>
          <p className="text-xs uppercase tracking-widest text-brand-cream-muted font-bold">
            Punilla Deers Esports
          </p>
        </div>

        <LoginForm redirectTo={redirectTo || '/admin'} />

        <div className="pt-2 border-t border-brand-border text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-cream-muted hover:text-brand-cream-bright"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Volver al sitio público
          </Link>
        </div>
      </div>
    </div>
  )
}
