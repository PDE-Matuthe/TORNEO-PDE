'use server'

import { revalidatePath } from 'next/cache'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export interface ProfileActionState {
  error?: string
  success?: string
}

export async function updateProfileAction(
  _prevState: ProfileActionState,
  formData: FormData
): Promise<ProfileActionState> {
  const nombre = String(formData.get('nombre') || '').trim()
  const riotId = String(formData.get('riot_id') || '').trim()
  const avatarUrlRaw = String(formData.get('avatar_url') || '').trim()

  if (nombre.length < 2) {
    return { error: 'El nombre o apodo debe tener al menos 2 caracteres.' }
  }

  if (
    avatarUrlRaw &&
    !avatarUrlRaw.startsWith('https://') &&
    !avatarUrlRaw.startsWith('http://') &&
    !avatarUrlRaw.startsWith('/')
  ) {
    return { error: 'La URL del avatar debe comenzar con https://, http:// o /.' }
  }

  const supabase = await createSupabaseServerClient()
  if (!supabase) {
    return { error: 'Base de datos no configurada.' }
  }

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Debes iniciar sesión para editar tu perfil.' }
  }

  const { error } = await supabase.auth.updateUser({
    data: {
      ...(user.user_metadata ?? {}),
      nombre,
      riot_id: riotId || null,
      avatar_url: avatarUrlRaw || null,
    },
  })

  if (error) {
    return { error: `No se pudo actualizar el perfil: ${error.message}` }
  }

  revalidatePath('/', 'layout')
  revalidatePath('/perfil')
  return { success: 'Perfil actualizado correctamente.' }
}
