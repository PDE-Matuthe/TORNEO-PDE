import { AuthSplitShell } from '@/components/auth/AuthSplitShell'
import { RecoverForm } from './RecoverForm'

export const dynamic = 'force-dynamic'

export default function RecoverPasswordPage() {
  return (
    <AuthSplitShell
      mode="recover"
      title="Recuperar Clave"
      subtitle="Ingresá tu correo electrónico y te enviaremos un enlace seguro."
    >
      <RecoverForm />
    </AuthSplitShell>
  )
}
