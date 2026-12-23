import { NextResponse, type NextRequest } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { isAdminUser } from '@/lib/local-db/auth-constants'

function getSafeNextPath(raw: string | null, userIsAdmin: boolean): string {
  const trimmed = (raw || '').trim()
  if (trimmed && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    if (trimmed.startsWith('/admin') && !userIsAdmin) {
      return '/'
    }
    return trimmed
  }
  return userIsAdmin ? '/admin' : '/'
}

function resolveOrigin(request: NextRequest, origin: string): string {
  const forwardedHost = request.headers.get('x-forwarded-host')
  const isLocal = process.env.NODE_ENV === 'development'
  if (!isLocal && forwardedHost) {
    const proto = request.headers.get('x-forwarded-proto') || 'https'
    return `${proto}://${forwardedHost}`
  }
  return origin
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const baseOrigin = resolveOrigin(request, origin)

  const providerError =
    searchParams.get('error_description') || searchParams.get('error')
  if (providerError) {
    const errUrl = new URL('/login', baseOrigin)
    errUrl.searchParams.set('oauthError', providerError)
    return NextResponse.redirect(errUrl)
  }

  const code = searchParams.get('code')
  const nextParam = searchParams.get('next')

  if (code) {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code)
      if (!error && data.user) {
        const userIsAdmin = isAdminUser(data.user)
        const targetPath = getSafeNextPath(nextParam, userIsAdmin)
        return NextResponse.redirect(`${baseOrigin}${targetPath}`)
      }

      const errUrl = new URL('/login', baseOrigin)
      errUrl.searchParams.set(
        'oauthError',
        error?.message || 'No se pudo validar la sesión OAuth.'
      )
      return NextResponse.redirect(errUrl)
    }
  }

  const fallbackUrl = new URL('/login', baseOrigin)
  fallbackUrl.searchParams.set(
    'oauthError',
    'No se recibió un código de autorización válido.'
  )
  return NextResponse.redirect(fallbackUrl)
}
