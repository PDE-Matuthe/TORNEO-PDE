'use server'

import { redirect } from 'next/navigation'
import { requireAdmin, revalidateTorneoPages } from '@/actions/_helpers'
import type { RolJuego, TipoRol } from '@/types/database'

export interface JugadorFormState {
  error?: string
}

export async function createJugadorAction(
  _prevState: JugadorFormState,
  formData: FormData
): Promise<JugadorFormState> {
  try {
    const { supabase } = await requireAdmin()
    const nombre_invocador = String(formData.get('nombre_invocador') || '').trim()
    const tipo_rol = String(formData.get('tipo_rol') || 'TITULAR') as TipoRol
    const rawRolJuego = String(formData.get('rol_juego') || '').trim()
    const equipo_id = String(formData.get('equipo_id') || '').trim() || null
    const puuid = String(formData.get('puuid') || '').trim() || null

    const rol_juego: RolJuego | null =
      tipo_rol === 'COACH' || tipo_rol === 'STAFF'
        ? null
        : ((rawRolJuego || 'FILL') as RolJuego)

    const necesitaPosicion = tipo_rol === 'TITULAR' || tipo_rol === 'SUPLENTE'
    if (!nombre_invocador || !tipo_rol || (necesitaPosicion && !rol_juego)) {
      return { error: 'Nombre de invocador, tipo de rol y posición son obligatorios.' }
    }

    const { error } = await supabase.from('jugadores').insert({
      nombre_invocador,
      tipo_rol,
      rol_juego,
      equipo_id,
      puuid,
    })

    if (error) {
      return { error: error.message }
    }

    revalidateTorneoPages()
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Error al crear jugador.' }
  }

  redirect('/admin/jugadores?success=Jugador+creado+exitosamente')
}

export async function updateJugadorAction(jugadorId: string, formData: FormData) {
  const { supabase } = await requireAdmin()
  const nombre_invocador = String(formData.get('nombre_invocador') || '').trim()
  const tipo_rol = String(formData.get('tipo_rol') || 'TITULAR') as TipoRol
  const rawRolJuego = String(formData.get('rol_juego') || '').trim()
  const equipo_id = String(formData.get('equipo_id') || '').trim() || null
  const puuid = String(formData.get('puuid') || '').trim() || null

  const rol_juego: RolJuego | null =
    tipo_rol === 'COACH' || tipo_rol === 'STAFF'
      ? null
      : ((rawRolJuego || 'FILL') as RolJuego)

  const { error } = await supabase
    .from('jugadores')
    .update({
      nombre_invocador,
      tipo_rol,
      rol_juego,
      equipo_id,
      puuid,
    })
    .eq('id', jugadorId)

  if (error) {
    redirect(`/admin/jugadores/${jugadorId}?error=${encodeURIComponent(error.message)}`)
  }

  revalidateTorneoPages()
  redirect('/admin/jugadores?success=Jugador+actualizado+exitosamente')
}

export async function deleteJugadorAction(jugadorId: string) {
  const { supabase } = await requireAdmin()
  const { error } = await supabase.from('jugadores').delete().eq('id', jugadorId)

  if (error) {
    redirect(`/admin/jugadores?error=${encodeURIComponent(error.message)}`)
  }

  revalidateTorneoPages()
  redirect('/admin/jugadores?success=Jugador+eliminado')
}
