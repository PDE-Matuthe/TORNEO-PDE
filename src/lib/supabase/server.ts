import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/types/database'
import { getSupabaseEnv, isSupabaseConfigured } from '@/lib/env'

export async function createSupabaseServerClient() {
  if (!isSupabaseConfigured()) {
    return null
  }

  const { url, anonKey } = getSupabaseEnv()
  const cookieStore = await cookies()

  return createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options)
          })
        } catch {
          // En Server Components de solo lectura Next.js ignora setAll;
          // el refresco de cookies lo maneja src/middleware.ts.
        }
      },
    },
  })
}
