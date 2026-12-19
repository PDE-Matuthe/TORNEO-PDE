import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { Database } from '@/types/database'
import { isLocalDbEnabled, isSupabaseConfigured } from '@/lib/env'
import {
  decodeLocalSession,
  isAdminUser,
  LOCAL_SESSION_COOKIE_NAME,
} from '@/lib/local-db/auth-constants'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  if (isLocalDbEnabled()) {
    const session = decodeLocalSession(request.cookies.get(LOCAL_SESSION_COOKIE_NAME)?.value)
    const isAdmin = session?.rol === 'ADMIN'
    const pathname = request.nextUrl.pathname

    if (pathname.startsWith('/admin')) {
      if (!session) {
        const loginUrl = request.nextUrl.clone()
        loginUrl.pathname = '/login'
        loginUrl.searchParams.set('redirectTo', pathname)
        return NextResponse.redirect(loginUrl)
      }
      if (!isAdmin) {
        const homeUrl = request.nextUrl.clone()
        homeUrl.pathname = '/'
        homeUrl.search = ''
        return NextResponse.redirect(homeUrl)
      }
    }

    if ((pathname === '/login' || pathname === '/register') && session) {
      const targetUrl = request.nextUrl.clone()
      targetUrl.pathname = isAdmin ? '/admin' : '/'
      targetUrl.search = ''
      return NextResponse.redirect(targetUrl)
    }

    return supabaseResponse
  }

  if (!isSupabaseConfigured()) {
    return supabaseResponse
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        supabaseResponse = NextResponse.next({
          request,
        })
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        )
      },
    },
  })

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname
  const userIsAdmin = isAdminUser(user)

  if (pathname.startsWith('/admin')) {
    if (!user) {
      const loginUrl = request.nextUrl.clone()
      loginUrl.pathname = '/login'
      loginUrl.searchParams.set('redirectTo', pathname)
      return NextResponse.redirect(loginUrl)
    }
    if (!userIsAdmin) {
      const homeUrl = request.nextUrl.clone()
      homeUrl.pathname = '/'
      homeUrl.search = ''
      return NextResponse.redirect(homeUrl)
    }
  }

  if ((pathname === '/login' || pathname === '/register') && user) {
    const targetUrl = request.nextUrl.clone()
    targetUrl.pathname = userIsAdmin ? '/admin' : '/'
    targetUrl.search = ''
    return NextResponse.redirect(targetUrl)
  }

  return supabaseResponse
}
