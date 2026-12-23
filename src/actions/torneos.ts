'use server'

import { redirect } from 'next/navigation'
import { requireAdmin, revalidateTorneoPages } from '@/actions/_helpers'
import type { FaseTorneo, TorneoEstado } from '@/types/database'

export interface TorneoFormState {
  error?: string
}

export async function createTorneoAction(
  _prevState: TorneoFormState,
  formData: FormData
): Promise<TorneoFormState> {
  let newId: string | null = null

  try {
    const { supabase } = await requireAdmin()
    const nombre = String(formData.get('nombre') || '').trim()
    const descripcion = String(formData.get('descripcion') || '').trim() || null
    const fecha_inicio = String(formData.get('fecha_inicio') || '').trim() || null
    const fecha_fin = String(formData.get('fecha_fin') || '').trim() || null
    const estado = (String(formData.get('estado') || 'PROXIMO') as TorneoEstado)
    const precioRaw = Number(String(formData.get('precio_inscripcion') || '0').replace(',', '.'))
    const precio_inscripcion = Number.isFinite(precioRaw) && precioRaw >= 0 ? precioRaw : 0
    const inscripciones_abiertas = formData.get('inscripciones_abiertas') !== 'false'

    if (!nombre) {
      return { error: 'El nombre del torneo es obligatorio.' }
    }

    const { data, error } = await supabase
      .from('torneos')
      .insert({
        nombre,
        descripcion,
        fecha_inicio,
        fecha_fin,
        estado,
        precio_inscripcion,
        inscripciones_abiertas,
        activo: false,
      })
      .select('id')
      .single()

    if (error || !data) {
      return { error: error?.message || 'No se pudo crear el torneo.' }
    }

    const createdId = data.id
    newId = createdId
    revalidateTorneoPages(createdId)
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Error al crear torneo.' }
  }

  redirect(`/admin/torneos/${newId}?success=Torneo+creado,+ahora+inscribe+equipos`)
}

export async function updateTorneoAction(torneoId: string, formData: FormData) {
  const { supabase } = await requireAdmin()
  const nombre = String(formData.get('nombre') || '').trim()
  const descripcion = String(formData.get('descripcion') || '').trim() || null
  const fecha_inicio = String(formData.get('fecha_inicio') || '').trim() || null
  const fecha_fin = String(formData.get('fecha_fin') || '').trim() || null
  const estado = (String(formData.get('estado') || 'PROXIMO') as TorneoEstado)
  const precioRaw = Number(String(formData.get('precio_inscripcion') || '0').replace(',', '.'))
  const precio_inscripcion = Number.isFinite(precioRaw) && precioRaw >= 0 ? precioRaw : 0
  const inscripciones_abiertas = formData.get('inscripciones_abiertas') === 'on'

  if (!nombre) {
    redirect(`/admin/torneos/${torneoId}?error=El+nombre+es+obligatorio`)
  }

  const { error } = await supabase
    .from('torneos')
    .update({
      nombre,
      descripcion,
      fecha_inicio,
      fecha_fin,
      estado,
      precio_inscripcion,
      inscripciones_abiertas,
    })
    .eq('id', torneoId)

  if (error) {
    redirect(`/admin/torneos/${torneoId}?error=${encodeURIComponent(error.message)}`)
  }

  revalidateTorneoPages(torneoId)
  redirect(`/admin/torneos/${torneoId}?success=Guardado+correctamente`)
}

export async function activateTorneoAction(torneoId: string) {
  const { supabase } = await requireAdmin()

  const { error: rpcError } = await supabase.rpc('activar_torneo', {
    p_torneo_id: torneoId,
  })

  if (rpcError) {
    // Fallback secuencial si la función RPC aún no se ejecutó
    await supabase.from('torneos').update({ activo: false }).eq('activo', true)
    const { error: updError } = await supabase
      .from('torneos')
      .update({ activo: true })
      .eq('id', torneoId)

    if (updError) {
      redirect(`/admin/torneos?error=${encodeURIComponent(updError.message)}`)
    }
  }

  revalidateTorneoPages(torneoId)
  redirect('/admin/torneos?success=Torneo+activado+exitosamente')
}

export async function deleteTorneoAction(torneoId: string) {
  const { supabase } = await requireAdmin()
  const { error } = await supabase.from('torneos').delete().eq('id', torneoId)

  if (error) {
    redirect(`/admin/torneos?error=${encodeURIComponent(error.message)}`)
  }

  revalidateTorneoPages()
  redirect('/admin/torneos?success=Torneo+eliminado')
}

export async function addEquipoToTorneoAction(torneoId: string, equipoId: string) {
  const { supabase } = await requireAdmin()

  const { error } = await supabase
    .from('torneo_equipos')
    .upsert(
      { torneo_id: torneoId, equipo_id: equipoId },
      { onConflict: 'torneo_id,equipo_id', ignoreDuplicates: true }
    )

  if (error) {
    redirect(`/admin/torneos/${torneoId}?error=${encodeURIComponent(error.message)}`)
  }

  revalidateTorneoPages(torneoId)
  redirect(`/admin/torneos/${torneoId}?success=Equipo+inscrito`)
}

export async function removeEquipoFromTorneoAction(torneoId: string, equipoId: string) {
  const { supabase } = await requireAdmin()

  const { error } = await supabase
    .from('torneo_equipos')
    .delete()
    .eq('torneo_id', torneoId)
    .eq('equipo_id', equipoId)

  if (error) {
    redirect(`/admin/torneos/${torneoId}?error=${encodeURIComponent(error.message)}`)
  }

  revalidateTorneoPages(torneoId)
  redirect(`/admin/torneos/${torneoId}?success=Equipo+removido`)
}

/**
 * Genera automáticamente las 15 partidas de un Bracket Bo1 desde Octavos:
 * - Octavos: 8 partidas (pos 1..8), asignando los equipos inscritos si hay.
 * - Cuartos: 4 partidas (pos 1..4)
 * - Semifinal: 2 partidas (pos 1..2)
 * - Final: 1 partida (pos 1)
 */
export async function generarBracketOctavosAction(torneoId: string, formData: FormData) {
  const { supabase } = await requireAdmin()

  const fechaBaseRaw = String(formData.get('fecha_inicio_bracket') || '').trim()
  const sortearEquipos = formData.get('sortear_equipos') === 'on'
  const baseDate = fechaBaseRaw ? new Date(fechaBaseRaw) : new Date()

  // Verificar si ya existen partidas en el torneo
  const { count } = await supabase
    .from('partidas')
    .select('*', { count: 'exact', head: true })
    .eq('torneo_id', torneoId)

  if ((count ?? 0) > 0) {
    redirect(
      `/admin/torneos/${torneoId}?error=El+torneo+ya+tiene+partidas+creadas.+B%C3%B3rralas+antes+de+regenerar+el+bracket`
    )
  }

  let equiposIds: string[] = []
  if (sortearEquipos) {
    const { data: inscritos } = await supabase
      .from('torneo_equipos')
      .select('equipo_id')
      .eq('torneo_id', torneoId)

    equiposIds = (inscritos ?? []).map((r) => r.equipo_id)
    // Mezcla Fisher-Yates para sorteo justo
    for (let i = equiposIds.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[equiposIds[i], equiposIds[j]] = [equiposIds[j], equiposIds[i]]
    }
  }

  const rondas: Array<{ fase: FaseTorneo; cantidad: number; diasOffset: number }> = [
    { fase: 'Octavos', cantidad: 8, diasOffset: 0 },
    { fase: 'Cuartos', cantidad: 4, diasOffset: 7 },
    { fase: 'Semifinal', cantidad: 2, diasOffset: 14 },
    { fase: 'Final', cantidad: 1, diasOffset: 21 },
  ]

  const rowsToInsert: Array<{
    torneo_id: string
    fase_torneo: FaseTorneo
    posicion_bracket: number
    estado: 'PROGRAMADO'
    fecha_partida: string
    equipo_azul_id: string | null
    equipo_rojo_id: string | null
  }> = []

  for (const ronda of rondas) {
    const fechaRonda = new Date(baseDate)
    fechaRonda.setDate(fechaRonda.getDate() + ronda.diasOffset)

    for (let pos = 1; pos <= ronda.cantidad; pos++) {
      let azul: string | null = null
      let rojo: string | null = null

      if (ronda.fase === 'Octavos' && sortearEquipos) {
        const idx = (pos - 1) * 2
        azul = equiposIds[idx] ?? null
        rojo = equiposIds[idx + 1] ?? null
      }

      rowsToInsert.push({
        torneo_id: torneoId,
        fase_torneo: ronda.fase,
        posicion_bracket: pos,
        estado: 'PROGRAMADO',
        fecha_partida: fechaRonda.toISOString(),
        equipo_azul_id: azul,
        equipo_rojo_id: rojo,
      })
    }
  }

  const { error } = await supabase.from('partidas').insert(rowsToInsert)

  if (error) {
    redirect(`/admin/torneos/${torneoId}?error=${encodeURIComponent(error.message)}`)
  }

  revalidateTorneoPages(torneoId)
  redirect(
    `/admin/torneos/${torneoId}?success=Llave+de+Octavos+(15+partidas)+generada+correctamente`
  )
}
