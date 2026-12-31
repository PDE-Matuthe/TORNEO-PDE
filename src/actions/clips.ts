'use server'

import { revalidatePath } from 'next/cache'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { isAdminUser } from '@/lib/local-db/auth-constants'
import type { ClipCategory, ClipPlatform, ViralClip } from '@/lib/clips-data'

export interface ClipActionState {
  error?: string
  success?: string
}

interface ClipDbRow {
  id: string
  user_id: string | null
  titulo: string
  creador_handle: string
  plataforma: ClipPlatform
  categoria: ClipCategory
  url: string
  thumbnail_url: string | null
  vistas_reportadas: number
  estado: 'PENDIENTE' | 'Aprobado' | 'Récord actual' | 'Ganador' | 'RECHAZADO'
  created_at: string
}

interface DynamicFromClient {
  from: (table: string) => {
    select: (cols?: string) => {
      order: (col: string, opts?: { ascending?: boolean }) => Promise<{
        data: ClipDbRow[] | null
        error: { message: string } | null
      }>
      eq: (col: string, val: string) => Promise<{
        data: ClipDbRow[] | null
        error: { message: string } | null
      }>
    }
    insert: (row: Record<string, unknown>) => Promise<{
      error: { message: string } | null
    }>
    update: (patch: Record<string, unknown>) => {
      eq: (col: string, val: string) => Promise<{
        error: { message: string } | null
      }>
    }
    delete: () => {
      eq: (col: string, val: string) => Promise<{
        error: { message: string } | null
      }>
    }
  }
}

export async function getAllClipsFromDb(): Promise<ClipDbRow[]> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return []
  const client = supabase as unknown as DynamicFromClient
  const { data } = await client
    .from('clips')
    .select('*')
    .order('created_at', { ascending: false })
  return data ?? []
}

export async function getApprovedClipsFromDb(): Promise<ViralClip[]> {
  const rows = await getAllClipsFromDb()
  return rows
    .filter(
      (r) =>
        r.estado === 'Aprobado' ||
        r.estado === 'Récord actual' ||
        r.estado === 'Ganador'
    )
    .map((r) => ({
      id: r.id,
      titulo: r.titulo,
      creadorHandle: r.creador_handle,
      plataforma: r.plataforma,
      categoria: r.categoria,
      estado: r.estado as ViralClip['estado'],
      vistasReportadas: Number(r.vistas_reportadas ?? 0),
      url: r.url,
      thumbnailUrl: r.thumbnail_url ?? undefined,
      fechaPublicacion: r.plataforma,
    }))
}

export async function submitClipAction(
  _prevState: ClipActionState,
  formData: FormData
): Promise<ClipActionState> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) {
    return { error: 'Base de datos no configurada.' }
  }

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Debés iniciar sesión para subir un clip.' }
  }

  const titulo = String(formData.get('titulo') || '').trim()
  const url = String(formData.get('url') || '').trim()
  const creadorHandleRaw = String(formData.get('creador_handle') || '').trim()
  const categoriaRaw = String(formData.get('categoria') || 'Copa PDE')
  const plataformaRaw = String(formData.get('plataforma') || 'TikTok')
  const vistasRaw = Number(String(formData.get('vistas_reportadas') || '0'))

  if (titulo.length < 3) {
    return { error: 'El título debe tener al menos 3 caracteres.' }
  }

  if (!url.startsWith('https://') && !url.startsWith('http://')) {
    return { error: 'Pegá un enlace válido que comience con https:// o http://.' }
  }

  const categoria: ClipCategory = ['Copa PDE', 'Graciosos', 'Jugadas'].includes(
    categoriaRaw
  )
    ? (categoriaRaw as ClipCategory)
    : 'Copa PDE'

  const plataforma: ClipPlatform = ['TikTok', 'Shorts', 'Reels'].includes(
    plataformaRaw
  )
    ? (plataformaRaw as ClipPlatform)
    : 'TikTok'

  const meta = user.user_metadata ?? {}
  const defaultHandle =
    typeof meta.nombre === 'string' && meta.nombre.trim()
      ? `@${meta.nombre.trim().replace(/^@/, '')}`
      : `@${user.email?.split('@')[0] || 'creador'}`
  const creadorHandle = creadorHandleRaw || defaultHandle

  const client = supabase as unknown as DynamicFromClient
  const { error } = await client.from('clips').insert({
    user_id: user.id,
    titulo,
    creador_handle: creadorHandle,
    plataforma,
    categoria,
    url,
    thumbnail_url: 'https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Yasuo_0.jpg',
    vistas_reportadas: Number.isFinite(vistasRaw) && vistasRaw >= 0 ? Math.round(vistasRaw) : 0,
    estado: 'PENDIENTE',
  })

  if (error) {
    return { error: `No se pudo enviar el clip: ${error.message}` }
  }

  revalidatePath('/clips')
  revalidatePath('/admin')
  return {
    success:
      '¡Clip enviado! Quedó pendiente y se notificó al Admin para su aprobación.',
  }
}

export async function aprobarClipAction(clipId: string): Promise<ClipActionState> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return { error: 'Base de datos no configurada.' }

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || !isAdminUser(user)) {
    return { error: 'Solo los administradores pueden aprobar clips.' }
  }

  const client = supabase as unknown as DynamicFromClient
  const { error } = await client
    .from('clips')
    .update({ estado: 'Aprobado' })
    .eq('id', clipId)

  if (error) return { error: error.message }

  revalidatePath('/clips')
  revalidatePath('/admin')
  return { success: 'Clip aprobado y publicado en el Muro de Clips.' }
}

export async function rechazarClipAction(clipId: string): Promise<ClipActionState> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return { error: 'Base de datos no configurada.' }

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || !isAdminUser(user)) {
    return { error: 'Solo los administradores pueden rechazar clips.' }
  }

  const client = supabase as unknown as DynamicFromClient
  const { error } = await client
    .from('clips')
    .update({ estado: 'RECHAZADO' })
    .eq('id', clipId)

  if (error) return { error: error.message }

  revalidatePath('/clips')
  revalidatePath('/admin')
  return { success: 'Clip rechazado.' }
}

export async function deleteClipAction(clipId: string): Promise<ClipActionState> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return { error: 'Base de datos no configurada.' }

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || !isAdminUser(user)) {
    return { error: 'Solo los administradores pueden eliminar clips.' }
  }

  const client = supabase as unknown as DynamicFromClient
  const { error } = await client.from('clips').delete().eq('id', clipId)
  if (error) return { error: error.message }

  revalidatePath('/clips')
  revalidatePath('/admin')
  return { success: 'Clip eliminado.' }
}

export type { ClipDbRow }
