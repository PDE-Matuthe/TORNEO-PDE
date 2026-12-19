import { createServerClient } from '@supabase/ssr'
import type { SupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import type { Database } from '@/types/database'
import { getSupabaseEnv, isLocalDbEnabled, isSupabaseConfigured } from '@/lib/env'
import { createLocalDbServerClient } from '@/lib/local-db/client'

export async function createSupabaseServerClient() {
  if (isLocalDbEnabled()) {
    return createLocalDbServerClient() as unknown as SupabaseClient<Database>
  }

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
