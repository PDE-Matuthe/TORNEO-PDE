import { revalidatePath } from 'next/cache'
import { createSupabaseServerClient } from '@/lib/supabase/server'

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

  return { supabase, user }
}

export function revalidateTorneoPages(torneoId?: string) {
  revalidatePath('/')
  revalidatePath('/calendario')
  revalidatePath('/bracket')
  revalidatePath('/equipos')
  revalidatePath('/mvp')
  revalidatePath('/torneos-anteriores')
  revalidatePath('/admin')
  revalidatePath('/admin/torneos')
  revalidatePath('/admin/partidas')
  revalidatePath('/admin/equipos')
  revalidatePath('/admin/jugadores')

  if (torneoId) {
    revalidatePath(`/torneo/${torneoId}/calendario`)
    revalidatePath(`/torneo/${torneoId}/bracket`)
    revalidatePath(`/torneo/${torneoId}/equipos`)
    revalidatePath(`/torneo/${torneoId}/mvp`)
    revalidatePath(`/admin/torneos/${torneoId}`)
  }
}
