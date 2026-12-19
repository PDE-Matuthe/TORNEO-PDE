import { isDatabaseConfigured } from '@/lib/env'
import { SetupNotice } from '@/components/SetupNotice'
import { AuthSplitShell } from '@/components/auth/AuthSplitShell'
import { RegisterForm } from './RegisterForm'

export const dynamic = 'force-dynamic'

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string }>
}) {
  const { redirectTo } = await searchParams
  const configured = isDatabaseConfigured()

  return (
    <AuthSplitShell
      mode="register"
      title="Crear Cuenta"
      subtitle="Registrate para inscribir tu equipo y votar en el Pick’em."
      redirectTo={redirectTo}
    >
      {!configured && <SetupNotice />}
      <RegisterForm redirectTo={redirectTo || ''} />
    </AuthSplitShell>
  )
}
