import { isDatabaseConfigured, isLocalDbEnabled } from '@/lib/env'
import { getLocalAdminCredentials } from '@/lib/local-db/auth-constants'
import { getAuthTournamentTelemetry } from '@/lib/queries/auth-telemetry'
import { SetupNotice } from '@/components/SetupNotice'
import { AuthSplitShell } from '@/components/auth/AuthSplitShell'
import { LoginForm } from './LoginForm'

export const dynamic = 'force-dynamic'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string; oauthError?: string }>
}) {
  const [{ redirectTo, oauthError }, telemetry] = await Promise.all([
    searchParams,
    getAuthTournamentTelemetry(),
  ])
  const configured = isDatabaseConfigured()
  const localMode = isLocalDbEnabled()
  const localCreds = localMode ? getLocalAdminCredentials() : null

  return (
    <AuthSplitShell
      mode="login"
      title="Iniciar Sesión"
      subtitle="Identificate para gestionar tu equipo, inscripción o panel administrativo."
      redirectTo={redirectTo}
      oauthError={oauthError}
      telemetry={telemetry}
    >
      {!configured && <SetupNotice />}

      <LoginForm redirectTo={redirectTo || ''} />

      {localMode && localCreds && (
        <div className="rounded-lg bg-black/55 border border-white/10 p-3 text-[11px] text-brand-cream-muted space-y-1">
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
