import { revalidatePath } from 'next/cache'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { isAdminUser } from '@/lib/local-db/auth-constants'

export async function requireAdmin() {
  const supabase = await createSupabaseServerClient()
  if (!supabase) {
    throw new Error('Supabase no está configurado en las variables de entorno.')
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    throw new Error('No autorizado. Inicia sesión como administrador.')
  }

  if (!isAdminUser(user)) {
    throw new Error('No autorizado. Se requieren permisos de administrador.')
  }

  return { supabase, user }
}

export function revalidateTorneoPages(torneoId?: string) {
  revalidatePath('/')
  revalidatePath('/calendario')
  revalidatePath('/equipos')
  revalidatePath('/mvp')
  revalidatePath('/admin')
  revalidatePath('/admin/torneos')
  revalidatePath('/admin/partidas')
  revalidatePath('/admin/equipos')
  revalidatePath('/admin/jugadores')

  if (torneoId) {
    revalidatePath(`/admin/torneos/${torneoId}`)
  }
}
