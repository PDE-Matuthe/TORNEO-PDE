export function isLocalDbEnabled(): boolean {
  const raw = process.env.USE_LOCAL_DB?.trim().toLowerCase()
  return raw === 'true' || raw === '1'
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !key) return false
  if (url.includes('tu-proyecto.supabase.co') || key.includes('tu-anon-key-aqui')) {
    return false
  }
  return url.startsWith('http://') || url.startsWith('https://')
}

export function isDatabaseConfigured(): boolean {
  return isLocalDbEnabled() || isSupabaseConfigured()
}

export function getSupabaseEnv(): { url: string; anonKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    throw new Error(
      'Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY en las variables de entorno.'
    )
  }

  return { url, anonKey }
}

export const STREAM_CHANNEL_URL =
  process.env.NEXT_PUBLIC_STREAM_URL || 'https://www.twitch.tv/nachopunto2'

export const DEFAULT_YOUTUBE_CHANNEL_ID =
  process.env.YOUTUBE_CHANNEL_ID || 'UCtGaMEQCeCmmSiiYGWXFAhg'
