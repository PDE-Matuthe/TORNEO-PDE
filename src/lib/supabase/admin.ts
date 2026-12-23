import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'
import { isLocalDbEnabled } from '@/lib/env'
import { createLocalDbServerClient } from '@/lib/local-db/client'

/**
 * Cliente Supabase con Service Role Key exclusivamente para rutas server-side
 * sin sesión de usuario (por ejemplo, webhooks de Mercado Pago).
 */
export function createSupabaseAdminClient(): SupabaseClient<Database> | null {
  if (isLocalDbEnabled()) {
    return createLocalDbServerClient() as unknown as SupabaseClient<Database>
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceKey) {
    return null
  }

  return createClient<Database>(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })
}
