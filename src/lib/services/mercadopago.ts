import crypto from 'crypto'

export interface MercadoPagoCheckoutResult {
  preferenceId: string
  initPoint: string
  qrData: string
  qrMode: 'pos_dynamic' | 'checkout_link'
}

export interface MercadoPagoPaymentInfo {
  id: string
  status: string
  statusDetail: string
  externalReference: string | null
  transactionAmount: number
  currencyId: string
  dateApproved: string | null
}

export function isMercadoPagoConfigured(): boolean {
  return Boolean(process.env.MP_ACCESS_TOKEN?.trim())
}

function getBaseSiteUrl(fallbackOrigin?: string): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (configured) return configured.replace(/\/+$/, '')
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  }
  if (fallbackOrigin) return fallbackOrigin.replace(/\/+$/, '')
  return 'http://localhost:3000'
}

/**
 * Genera una orden de pago en Mercado Pago vinculada por `external_reference = inscripcionId`.
 * Además intenta crear un QR dinámico interoperable (Instore Order API) si `MP_USER_ID` y
 * `MP_POS_ID` están configurados; de lo contrario usa la URL de Checkout Pro como payload del QR
 * para que sea 100% escaneable desde cualquier celular con aprobación automática por webhook.
 */
export async function createMercadoPagoPaymentForInscripcion(params: {
  inscripcionId: string
  torneoNombre: string
  equipoNombre: string
  siglas: string
  email: string
  amountARS: number
  origin?: string
}): Promise<MercadoPagoCheckoutResult> {
  const token = process.env.MP_ACCESS_TOKEN?.trim()
  if (!token) {
    throw new Error('MP_ACCESS_TOKEN no está configurado en las variables de entorno.')
  }

  const baseUrl = getBaseSiteUrl(params.origin)
  const notificationUrl = `${baseUrl}/api/webhooks/mercadopago`
  const title = `Inscripción ${params.torneoNombre} - ${params.equipoNombre} (${params.siglas})`

  // 1. Crear preferencia de Checkout Pro (funciona desde celular y web con cualquier medio de pago)
  const prefRes = await fetch('https://api.mercadopago.com/checkout/preferences', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      items: [
        {
          id: params.inscripcionId,
          title: title.slice(0, 250),
          quantity: 1,
          currency_id: 'ARS',
          unit_price: Number(params.amountARS),
        },
      ],
      payer: {
        email: params.email,
      },
      external_reference: params.inscripcionId,
      notification_url: notificationUrl,
      statement_descriptor: 'TORNEO PDE',
      back_urls: {
        success: `${baseUrl}/inscripcion?pago=ok`,
        pending: `${baseUrl}/inscripcion?pago=pendiente`,
        failure: `${baseUrl}/inscripcion?pago=error`,
      },
      auto_return: 'approved',
    }),
  })

  if (!prefRes.ok) {
    const errText = await prefRes.text()
    throw new Error(`Error al crear preferencia en Mercado Pago: ${errText}`)
  }

  const prefData = (await prefRes.json()) as {
    id: string
    init_point: string
    sandbox_init_point?: string
  }

  const isSandbox = token.startsWith('TEST-')
  const initPoint =
    isSandbox && prefData.sandbox_init_point
      ? prefData.sandbox_init_point
      : prefData.init_point

  // 2. Opcional: si hay caja POS configurada, generar QR dinámico interoperable EMVCo
  const mpUserId = process.env.MP_USER_ID?.trim()
  const mpPosId = process.env.MP_POS_ID?.trim()
  let qrData = initPoint
  let qrMode: 'pos_dynamic' | 'checkout_link' = 'checkout_link'

  if (mpUserId && mpPosId) {
    try {
      const orderRes = await fetch(
        `https://api.mercadopago.com/instore/qr/seller/collectors/${mpUserId}/pos/${mpPosId}/orders`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            external_reference: params.inscripcionId,
            title: title.slice(0, 120),
            description: `Inscripción equipo ${params.equipoNombre}`,
            notification_url: notificationUrl,
            total_amount: Number(params.amountARS),
            items: [
              {
                sku_number: params.siglas,
                category: 'esports',
                title: title.slice(0, 120),
                unit_price: Number(params.amountARS),
                quantity: 1,
                unit_measure: 'unit',
                total_amount: Number(params.amountARS),
              },
            ],
          }),
        }
      )

      if (orderRes.ok) {
        const orderJson = (await orderRes.json()) as { qr_data?: string }
        if (orderJson.qr_data) {
          qrData = orderJson.qr_data
          qrMode = 'pos_dynamic'
        }
      }
    } catch {
      // Mantiene fallback al QR de Checkout Pro sin interrumpir la inscripción
    }
  }

  return {
    preferenceId: prefData.id,
    initPoint,
    qrData,
    qrMode,
  }
}

/**
 * Consulta un pago real directamente en la API de Mercado Pago.
 */
export async function getMercadoPagoPayment(
  paymentId: string
): Promise<MercadoPagoPaymentInfo | null> {
  const token = process.env.MP_ACCESS_TOKEN?.trim()
  if (!token) return null

  const res = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: 'no-store',
  })

  if (!res.ok) return null

  const json = (await res.json()) as {
    id: number | string
    status: string
    status_detail?: string
    external_reference?: string | null
    transaction_amount?: number
    currency_id?: string
    date_approved?: string | null
  }

  return {
    id: String(json.id),
    status: json.status,
    statusDetail: json.status_detail || '',
    externalReference: json.external_reference ?? null,
    transactionAmount: Number(json.transaction_amount ?? 0),
    currencyId: json.currency_id || 'ARS',
    dateApproved: json.date_approved ?? null,
  }
}

/**
 * Verifica la firma HMAC-SHA256 enviada por Mercado Pago en el header `x-signature`.
 * Si `MP_WEBHOOK_SECRET` no está definido, omite la verificación criptográfica pero siempre
 * consulta el pago real en la API de Mercado Pago antes de aprobar.
 */
export function verifyMercadoPagoWebhookSignature(params: {
  xSignature: string | null
  xRequestId: string | null
  dataId: string
}): boolean {
  const secret = process.env.MP_WEBHOOK_SECRET?.trim()
  if (!secret) return true
  if (!params.xSignature) return false

  let ts = ''
  let v1 = ''
  for (const part of params.xSignature.split(',')) {
    const [k, v] = part.split('=').map((s) => s.trim())
    if (k === 'ts') ts = v
    if (k === 'v1') v1 = v
  }
  if (!ts || !v1) return false

  const manifest = `id:${params.dataId};request-id:${params.xRequestId || ''};ts:${ts};`
  const expected = crypto
    .createHmac('sha256', secret)
    .update(manifest)
    .digest('hex')

  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(v1))
  } catch {
    return false
  }
}
