import { isDatabaseConfigured, isLocalDbEnabled } from '@/lib/env'
import { getLocalAdminCredentials } from '@/lib/local-db/auth-constants'
import { SetupNotice } from '@/components/SetupNotice'
import { AuthSplitShell } from '@/components/auth/AuthSplitShell'
import { LoginForm } from './LoginForm'

export const dynamic = 'force-dynamic'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string }>
}) {
  const { redirectTo } = await searchParams
  const configured = isDatabaseConfigured()
  const localMode = isLocalDbEnabled()
  const localCreds = localMode ? getLocalAdminCredentials() : null

  return (
    <AuthSplitShell
      mode="login"
      title="Iniciar Sesión"
      subtitle="Accedé como capitán, jugador o administrador del torneo."
      redirectTo={redirectTo}
    >
      {!configured && <SetupNotice />}

      <LoginForm redirectTo={redirectTo || ''} />

      {localMode && localCreds && (
        <div className="rounded-lg bg-[#120b0c] border border-white/10 p-3 text-[11px] text-brand-cream-muted space-y-1">
          <div className="font-mono font-bold uppercase tracking-wider text-amber-300">
            Admin Local de Prueba
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-0.5 font-mono">
            <span>
              Email: <code className="text-brand-cream-bright">{localCreds.email}</code>
            </span>
            <span>
              Clave: <code className="text-brand-cream-bright">{localCreds.password}</code>
            </span>
          </div>
        </div>
      )}
    </AuthSplitShell>
  )
}
