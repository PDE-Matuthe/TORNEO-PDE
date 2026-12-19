import { NextResponse, type NextRequest } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getTorneoActivo } from '@/lib/queries/torneos'
import { getPartidasByTorneo } from '@/lib/queries/partidas'
import type { FaseTorneo, Prediccion } from '@/types/database'

export const dynamic = 'force-dynamic'

const POINTS_BY_FASE: Record<FaseTorneo, number> = {
  Dieciseisavos: 10,
  Octavos: 15,
  Cuartos: 25,
  Semifinal: 40,
  Final: 60,
}

export interface MatchPredictionItem {
  id: string
  fase_torneo: FaseTorneo
  posicion_bracket: number | null
  estado: 'PROGRAMADO' | 'EN_VIVO' | 'FINALIZADO'
  fecha_partida: string
  ganador_id: string | null
  puntos_en_juego: number
  equipo_azul: { id: string; nombre: string; siglas: string; logo_url: string | null }
  equipo_rojo: { id: string; nombre: string; siglas: string; logo_url: string | null }
  azul_votes: number
  rojo_votes: number
  total_votes: number
  azul_pct: number
  rojo_pct: number
  user_pick_equipo_id: string | null
}

export interface PredictionLeaderboardRow {
  usuario_key: string
  nombre_usuario: string
  puntos: number
  aciertos: number
  resueltas: number
  total_predicciones: number
  efectividad_pct: number
}

export async function GET(request: NextRequest) {
  const usuarioKey = request.nextUrl.searchParams.get('usuarioKey')?.trim() || ''

  const torneo = await getTorneoActivo()
  if (!torneo) {
    return NextResponse.json(
      { torneoNombre: null, matches: [], leaderboard: [], updatedAt: new Date().toISOString() },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    )
  }

  const supabase = await createSupabaseServerClient()
  const [partidas, predRes] = await Promise.all([
    getPartidasByTorneo(torneo.id),
    supabase
      ? supabase.from('predicciones').select('*').eq('torneo_id', torneo.id)
      : Promise.resolve({ data: [] as Prediccion[], error: null }),
  ])

  const allPredictions = (predRes.data ?? []) as Prediccion[]

  // Solo duelos confirmados (ambos equipos definidos)
  const confirmedPartidas = partidas
    .filter((m) => Boolean(m.equipo_azul && m.equipo_rojo))
    .sort((a, b) => {
      if (a.estado === 'EN_VIVO' && b.estado !== 'EN_VIVO') return -1
      if (b.estado === 'EN_VIVO' && a.estado !== 'EN_VIVO') return 1
      return new Date(a.fecha_partida).getTime() - new Date(b.fecha_partida).getTime()
    })

  const partidaMap = new Map(confirmedPartidas.map((p) => [p.id, p]))

  const matches: MatchPredictionItem[] = confirmedPartidas.map((m) => {
    const predsForMatch = allPredictions.filter((p) => p.partida_id === m.id)
    const azulVotes = predsForMatch.filter((p) => p.equipo_elegido_id === m.equipo_azul_id).length
    const rojoVotes = predsForMatch.filter((p) => p.equipo_elegido_id === m.equipo_rojo_id).length
    const totalVotes = azulVotes + rojoVotes
    const azulPct = totalVotes > 0 ? Math.round((azulVotes / totalVotes) * 100) : 50
    const rojoPct = totalVotes > 0 ? 100 - azulPct : 50
    const userPick = usuarioKey
      ? predsForMatch.find((p) => p.usuario_key === usuarioKey)?.equipo_elegido_id ?? null
      : null

    return {
      id: m.id,
      fase_torneo: m.fase_torneo,
      posicion_bracket: m.posicion_bracket,
      estado: m.estado,
      fecha_partida: m.fecha_partida,
      ganador_id: m.ganador_id,
      puntos_en_juego: POINTS_BY_FASE[m.fase_torneo] ?? 15,
      equipo_azul: m.equipo_azul!,
      equipo_rojo: m.equipo_rojo!,
      azul_votes: azulVotes,
      rojo_votes: rojoVotes,
      total_votes: totalVotes,
      azul_pct: azulPct,
      rojo_pct: rojoPct,
      user_pick_equipo_id: userPick,
    }
  })

  // Tabla de líderes por puntos
  const byUser = new Map<
    string,
    {
      nombre_usuario: string
      puntos: number
      aciertos: number
      resueltas: number
      total_predicciones: number
      latestUpdated: string
    }
  >()

  for (const pred of allPredictions) {
    const match = partidaMap.get(pred.partida_id)
    if (!match) continue

    const entry = byUser.get(pred.usuario_key) ?? {
      nombre_usuario: pred.nombre_usuario,
      puntos: 0,
      aciertos: 0,
      resueltas: 0,
      total_predicciones: 0,
      latestUpdated: pred.updated_at,
    }

    if (pred.updated_at >= entry.latestUpdated) {
      entry.nombre_usuario = pred.nombre_usuario
      entry.latestUpdated = pred.updated_at
    }

    entry.total_predicciones += 1
    if (match.estado === 'FINALIZADO' && match.ganador_id) {
      entry.resueltas += 1
      if (pred.equipo_elegido_id === match.ganador_id) {
        entry.aciertos += 1
        entry.puntos += POINTS_BY_FASE[match.fase_torneo] ?? 15
      }
    }

    byUser.set(pred.usuario_key, entry)
  }

  const leaderboard: PredictionLeaderboardRow[] = Array.from(byUser.entries())
    .map(([key, val]) => ({
      usuario_key: key,
      nombre_usuario: val.nombre_usuario,
      puntos: val.puntos,
      aciertos: val.aciertos,
      resueltas: val.resueltas,
      total_predicciones: val.total_predicciones,
      efectividad_pct:
        val.resueltas > 0 ? Math.round((val.aciertos / val.resueltas) * 100) : 0,
    }))
    .sort(
      (a, b) =>
        b.puntos - a.puntos ||
        b.aciertos - a.aciertos ||
        b.efectividad_pct - a.efectividad_pct ||
        a.nombre_usuario.localeCompare(b.nombre_usuario)
    )

  return NextResponse.json(
    {
      torneoNombre: torneo.nombre,
      matches,
      leaderboard,
      updatedAt: new Date().toISOString(),
    },
    { headers: { 'Cache-Control': 'no-store, max-age=0' } }
  )
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      partidaId?: string
      usuarioKey?: string
      nombreUsuario?: string
      equipoElegidoId?: string
    }

    const partidaId = String(body.partidaId || '').trim()
    const usuarioKey = String(body.usuarioKey || '').trim()
    const nombreUsuario = String(body.nombreUsuario || '').trim().slice(0, 32)
    const equipoElegidoId = String(body.equipoElegidoId || '').trim()

    if (!partidaId || !usuarioKey || !nombreUsuario || !equipoElegidoId) {
      return NextResponse.json(
        { error: 'Completa tu apodo y selecciona un equipo válido.' },
        { status: 400 }
      )
    }

    const supabase = await createSupabaseServerClient()
    if (!supabase) {
      return NextResponse.json({ error: 'Base de datos no configurada.' }, { status: 500 })
    }

    const { data: partida, error: partidaErr } = await supabase
      .from('partidas')
      .select('id, torneo_id, equipo_azul_id, equipo_rojo_id, estado')
      .eq('id', partidaId)
      .maybeSingle()

    if (partidaErr || !partida) {
      return NextResponse.json({ error: 'Partida no encontrada.' }, { status: 404 })
    }

    if (!partida.equipo_azul_id || !partida.equipo_rojo_id) {
      return NextResponse.json(
        { error: 'Solo se pueden predecir duelos con ambos equipos confirmados.' },
        { status: 400 }
      )
    }

    if (partida.estado !== 'PROGRAMADO') {
      return NextResponse.json(
        { error: 'Las predicciones para este duelo ya cerraron.' },
        { status: 400 }
      )
    }

    if (
      equipoElegidoId !== partida.equipo_azul_id &&
      equipoElegidoId !== partida.equipo_rojo_id
    ) {
      return NextResponse.json(
        { error: 'El equipo elegido no pertenece a este duelo.' },
        { status: 400 }
      )
    }

    const nowIso = new Date().toISOString()
    const { error: upsertErr } = await supabase.from('predicciones').upsert(
      {
        torneo_id: partida.torneo_id,
        partida_id: partida.id,
        usuario_key: usuarioKey,
        nombre_usuario: nombreUsuario,
        equipo_elegido_id: equipoElegidoId,
        updated_at: nowIso,
      },
      { onConflict: 'partida_id,usuario_key' }
    )

    if (upsertErr) {
      return NextResponse.json({ error: upsertErr.message }, { status: 500 })
    }

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Solicitud inválida.' }, { status: 400 })
  }
}
