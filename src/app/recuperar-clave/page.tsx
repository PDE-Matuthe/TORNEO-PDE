import { getAuthTournamentTelemetry } from '@/lib/queries/auth-telemetry'
import { AuthSplitShell } from '@/components/auth/AuthSplitShell'
import { RecoverForm } from './RecoverForm'

export const dynamic = 'force-dynamic'

export default async function RecoverPasswordPage() {
  const telemetry = await getAuthTournamentTelemetry()

  return (
    <AuthSplitShell
      mode="recover"
      title="Recuperar Clave"
      subtitle="Ingresá tu correo electrónico y te enviaremos un enlace seguro."
      telemetry={telemetry}
    >
      <RecoverForm />
    </AuthSplitShell>
  )
}
