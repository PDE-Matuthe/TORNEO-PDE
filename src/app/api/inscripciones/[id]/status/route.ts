import { NextResponse, type NextRequest } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { isAdminUser } from '@/lib/local-db/auth-constants'

export const dynamic = 'force-dynamic'

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  const supabase = await createSupabaseServerClient()
  if (!supabase) {
    return NextResponse.json({ error: 'DB no configurada' }, { status: 500 })
  }

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const { data: insc } = await supabase
    .from('inscripciones')
    .select('id, capitan_user_id, estado, pagado_at, mp_payment_id')
    .eq('id', id)
    .maybeSingle()

  if (!insc) {
    return NextResponse.json({ error: 'No encontrada' }, { status: 404 })
  }

  if (insc.capitan_user_id !== user.id && !isAdminUser(user)) {
    return NextResponse.json({ error: 'Prohibido' }, { status: 403 })
  }

  return NextResponse.json({
    id: insc.id,
    estado: insc.estado,
    pagadoAt: insc.pagado_at,
    mpPaymentId: insc.mp_payment_id,
  })
}
