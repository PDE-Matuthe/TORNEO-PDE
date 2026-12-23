export const LOCAL_SESSION_COOKIE_NAME = 'pde_local_session'
export const LOCAL_ADMIN_COOKIE_NAME = LOCAL_SESSION_COOKIE_NAME

export type LocalUserRole = 'ADMIN' | 'USER'

export interface LocalSessionPayload {
  id: string
  email: string
  nombre: string
  riot_id?: string | null
  avatar_url?: string | null
  rol: LocalUserRole
}

export function getLocalAdminCredentials(): { email: string; password: string } {
  return {
    email: process.env.LOCAL_ADMIN_EMAIL?.trim() || 'admin@punilladeers.com',
    password: process.env.LOCAL_ADMIN_PASSWORD || 'admin123',
  }
}

export function getLocalAdminCookieValue(): string {
  return `local-admin:${getLocalAdminCredentials().email.toLowerCase()}`
}

export function encodeLocalSession(payload: LocalSessionPayload): string {
  return encodeURIComponent(JSON.stringify(payload))
}

export function decodeLocalSession(raw: string | undefined): LocalSessionPayload | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as Partial<LocalSessionPayload>
    if (!parsed || typeof parsed.id !== 'string' || typeof parsed.email !== 'string') {
      return null
    }
    const rol: LocalUserRole = parsed.rol === 'ADMIN' ? 'ADMIN' : 'USER'
    return {
      id: parsed.id,
      email: parsed.email,
      nombre: typeof parsed.nombre === 'string' && parsed.nombre.trim() ? parsed.nombre : parsed.email,
      riot_id: typeof parsed.riot_id === 'string' ? parsed.riot_id : null,
      avatar_url: typeof parsed.avatar_url === 'string' ? parsed.avatar_url : null,
      rol,
    }
  } catch {
    return null
  }
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false
  const normalized = email.trim().toLowerCase()
  const localAdmin = getLocalAdminCredentials().email.toLowerCase()
  if (normalized === localAdmin) return true

  const extra = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
  return extra.includes(normalized)
}

export function isAdminUser(
  user:
    | {
        email?: string | null
        user_metadata?: Record<string, unknown>
        app_metadata?: Record<string, unknown>
      }
    | null
    | undefined
): boolean {
  if (!user) return false
  if (user.app_metadata?.rol === 'ADMIN') return true
  if (user.user_metadata?.rol === 'ADMIN') return true
  return isAdminEmail(user.email)
}
