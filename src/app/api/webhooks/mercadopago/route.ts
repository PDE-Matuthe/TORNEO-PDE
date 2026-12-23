import { NextResponse, type NextRequest } from 'next/server'
import { revalidatePath } from 'next/cache'
import { createSupabaseAdminClient } from '@/lib/supabase/admin'
import {
  getMercadoPagoPayment,
  verifyMercadoPagoWebhookSignature,
} from '@/lib/services/mercadopago'
import { approveInscripcionRecord } from '@/lib/inscripciones-approve'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const url = new URL(request.url)
    const body = (await request.json().catch(() => ({}))) as {
      type?: string
      topic?: string
      action?: string
      data?: { id?: string | number }
      id?: string | number
    }

    const topic =
      url.searchParams.get('type') ||
      url.searchParams.get('topic') ||
      body.type ||
      body.topic ||
      ''

    const dataIdRaw =
      url.searchParams.get('data.id') ||
      url.searchParams.get('id') ||
      body.data?.id ||
      body.id ||
      ''

    const dataId = String(dataIdRaw).trim()

    if (!dataId || (topic && !topic.includes('payment'))) {
      return NextResponse.json({ received: true, ignored: true })
    }

    const validSignature = verifyMercadoPagoWebhookSignature({
      xSignature: request.headers.get('x-signature'),
      xRequestId: request.headers.get('x-request-id'),
      dataId,
    })

    if (!validSignature) {
      return NextResponse.json({ error: 'Firma inválida' }, { status: 401 })
    }

    const payment = await getMercadoPagoPayment(dataId)
    if (!payment) {
      return NextResponse.json({ error: 'Pago no encontrado en MP' }, { status: 404 })
    }

    if (payment.status !== 'approved' || !payment.externalReference) {
      return NextResponse.json({
        received: true,
        status: payment.status,
        approved: false,
      })
    }

    const supabaseAdmin = createSupabaseAdminClient()
    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: 'Falta SUPABASE_SERVICE_ROLE_KEY en el servidor' },
        { status: 500 }
      )
    }

    // Validar que el monto pagado cubra el precio configurado del torneo
    const { data: insc } = await supabaseAdmin
      .from('inscripciones')
      .select('id, torneo_id, estado')
      .eq('id', payment.externalReference)
      .maybeSingle()

    if (!insc) {
      return NextResponse.json(
        { received: true, error: 'Inscripción no encontrada' },
        { status: 200 }
      )
    }

    const { data: torneo } = await supabaseAdmin
      .from('torneos')
      .select('precio_inscripcion')
      .eq('id', insc.torneo_id)
      .maybeSingle()

    const expectedAmount = Number(torneo?.precio_inscripcion ?? 0)
    if (expectedAmount > 0 && payment.transactionAmount + 0.01 < expectedAmount) {
      await supabaseAdmin
        .from('inscripciones')
        .update({
          mp_payment_id: payment.id,
          notas_admin: `Pago recibido ($${payment.transactionAmount}) menor al monto requerido ($${expectedAmount}).`,
          updated_at: new Date().toISOString(),
        })
        .eq('id', insc.id)

      return NextResponse.json({ received: true, approved: false, reason: 'amount_mismatch' })
    }

    const result = await approveInscripcionRecord(supabaseAdmin, insc.id, {
      mpPaymentId: payment.id,
      montoPago: payment.transactionAmount,
      pagadoAt: payment.dateApproved || new Date().toISOString(),
    })

    if (!result.ok) {
      return NextResponse.json({ received: true, approved: false, error: result.error })
    }

    revalidatePath('/inscripcion')
    revalidatePath('/admin/inscripciones')
    revalidatePath('/equipos')
    revalidatePath('/admin/equipos')

    return NextResponse.json({
      received: true,
      approved: true,
      equipoId: result.equipoId,
      alreadyApproved: Boolean(result.alreadyApproved),
    })
  } catch (err) {
    console.error('Error en webhook de Mercado Pago:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error interno' },
      { status: 500 }
    )
  }
}
