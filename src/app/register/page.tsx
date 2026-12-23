import { isDatabaseConfigured } from '@/lib/env'
import { getAuthTournamentTelemetry } from '@/lib/queries/auth-telemetry'
import { SetupNotice } from '@/components/SetupNotice'
import { AuthSplitShell } from '@/components/auth/AuthSplitShell'
import { RegisterForm } from './RegisterForm'

export const dynamic = 'force-dynamic'

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string; oauthError?: string }>
}) {
  const [{ redirectTo, oauthError }, telemetry] = await Promise.all([
    searchParams,
    getAuthTournamentTelemetry(),
  ])
  const configured = isDatabaseConfigured()

  return (
    <AuthSplitShell
      mode="register"
      title="Forjar Cuenta"
      subtitle="Emití tu credencial oficial de Capitán para anotar tu escuadra en los 32 cupos."
      redirectTo={redirectTo}
      oauthError={oauthError}
      telemetry={telemetry}
    >
      {!configured && <SetupNotice />}
      <RegisterForm redirectTo={redirectTo || ''} />
    </AuthSplitShell>
  )
}
