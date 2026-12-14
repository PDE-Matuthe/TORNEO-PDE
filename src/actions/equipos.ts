'use server'

import { redirect } from 'next/navigation'
import { requireAdmin, revalidateTorneoPages } from '@/actions/_helpers'

export interface EquipoFormState {
  error?: string
}

async function uploadLogoIfProvided(
  supabase: Awaited<ReturnType<typeof requireAdmin>>['supabase'],
  file: FormDataEntryValue | null
): Promise<string | null> {
  if (!(file instanceof File) || file.size === 0) {
    return null
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'png'
  const fileName = `logo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

  const arrayBuffer = await file.arrayBuffer()
  const { error } = await supabase.storage
    .from('team-logos')
    .upload(fileName, arrayBuffer, {
      contentType: file.type || 'image/png',
      upsert: false,
    })

  if (error) {
    throw new Error(`Error subiendo logo a Storage: ${error.message}`)
  }

  const { data } = supabase.storage.from('team-logos').getPublicUrl(fileName)
  return data.publicUrl
}

export async function createEquipoAction(
  _prevState: EquipoFormState,
  formData: FormData
): Promise<EquipoFormState> {
  try {
    const { supabase } = await requireAdmin()
    const nombre = String(formData.get('nombre') || '').trim()
    const siglas = String(formData.get('siglas') || '').trim().toUpperCase()
    const logoUrlText = String(formData.get('logo_url') || '').trim() || null
    const logoFile = formData.get('logo_file')

    if (!nombre || !siglas) {
      return { error: 'Nombre y siglas son obligatorios.' }
    }

    const uploadedUrl = await uploadLogoIfProvided(supabase, logoFile)
    const finalLogoUrl = uploadedUrl || logoUrlText

    const { error } = await supabase.from('equipos').insert({
      nombre,
      siglas,
      logo_url: finalLogoUrl,
    })

    if (error) {
      return { error: error.message }
    }

    revalidateTorneoPages()
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Error al crear equipo.' }
  }

  redirect('/admin/equipos?success=Equipo+creado+exitosamente')
}

export async function updateEquipoAction(equipoId: string, formData: FormData) {
  try {
    const { supabase } = await requireAdmin()
    const nombre = String(formData.get('nombre') || '').trim()
    const siglas = String(formData.get('siglas') || '').trim().toUpperCase()
    const logoUrlText = String(formData.get('logo_url') || '').trim()
    const logoFile = formData.get('logo_file')

    const uploadedUrl = await uploadLogoIfProvided(supabase, logoFile)

    const updates: { nombre?: string; siglas?: string; logo_url?: string | null } = {}
    if (nombre) updates.nombre = nombre
    if (siglas) updates.siglas = siglas
    if (uploadedUrl) {
      updates.logo_url = uploadedUrl
    } else if (logoUrlText !== '') {
      updates.logo_url = logoUrlText
    }

    const { error } = await supabase.from('equipos').update(updates).eq('id', equipoId)
    if (error) {
      redirect(`/admin/equipos/${equipoId}?error=${encodeURIComponent(error.message)}`)
    }

    revalidateTorneoPages()
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error actualizando equipo'
    redirect(`/admin/equipos/${equipoId}?error=${encodeURIComponent(message)}`)
  }

  redirect(`/admin/equipos/${equipoId}?success=Equipo+actualizado`)
}

export async function deleteEquipoAction(equipoId: string) {
  const { supabase } = await requireAdmin()
  const { error } = await supabase.from('equipos').delete().eq('id', equipoId)

  if (error) {
    redirect(`/admin/equipos?error=${encodeURIComponent(error.message)}`)
  }

  revalidateTorneoPages()
  redirect('/admin/equipos?success=Equipo+eliminado')
}

export async function assignPlayerToTeamAction(equipoId: string, formData: FormData) {
  const { supabase } = await requireAdmin()
  const jugadorId = String(formData.get('jugadorId') || '').trim()

  if (!jugadorId) {
    redirect(`/admin/equipos/${equipoId}?error=Selecciona+un+jugador`)
  }

  const { error } = await supabase
    .from('jugadores')
    .update({ equipo_id: equipoId })
    .eq('id', jugadorId)

  if (error) {
    redirect(`/admin/equipos/${equipoId}?error=${encodeURIComponent(error.message)}`)
  }

  revalidateTorneoPages()
  redirect(`/admin/equipos/${equipoId}?success=Jugador+fichado+al+roster`)
}

export async function releasePlayerFromTeamAction(equipoId: string, jugadorId: string) {
  const { supabase } = await requireAdmin()

  const { error } = await supabase
    .from('jugadores')
    .update({ equipo_id: null })
    .eq('id', jugadorId)

  if (error) {
    redirect(`/admin/equipos/${equipoId}?error=${encodeURIComponent(error.message)}`)
  }

  revalidateTorneoPages()
  redirect(`/admin/equipos/${equipoId}?success=Jugador+liberado+a+agentes+libres`)
}
