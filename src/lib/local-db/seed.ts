import type {
  Database,
  Equipo,
  Estadistica,
  Jugador,
  Partida,
  Prediccion,
  RolJuego,
  Torneo,
} from '@/types/database'

export type InscripcionRow = Database['public']['Tables']['inscripciones']['Row']
export type InscripcionJugadorRow = Database['public']['Tables']['inscripcion_jugadores']['Row']

export interface TorneoEquipoRow {
  torneo_id: string
  equipo_id: string
  fecha_inscripcion: string
}

import type { ClipCategory, ClipPlatform, ClipStatus } from '@/lib/clips-data'

export interface LocalClipRow {
  id: string
  user_id: string | null
  titulo: string
  creador_handle: string
  plataforma: ClipPlatform
  categoria: ClipCategory
  url: string
  thumbnail_url: string | null
  vistas_reportadas: number
  estado: 'PENDIENTE' | ClipStatus | 'RECHAZADO'
  created_at: string
}

export interface LocalUserRow {
  id: string
  email: string
  password: string
  nombre: string
  riot_id: string | null
  avatar_url?: string | null
  rol: 'ADMIN' | 'USER'
  created_at: string
}

export interface LocalDbSchema {
  torneos: Torneo[]
  equipos: Equipo[]
  torneo_equipos: TorneoEquipoRow[]
  jugadores: Jugador[]
  partidas: Partida[]
  estadisticas: Estadistica[]
  predicciones: Prediccion[]
  inscripciones: InscripcionRow[]
  inscripcion_jugadores: InscripcionJugadorRow[]
  clips: LocalClipRow[]
  usuarios_locales: LocalUserRow[]
}

const TEAMS_SEED: Array<{
  nombre: string
  siglas: string
  logo_url: string
  roster?: [string, string, string, string, string]
}> = [
  {
    nombre: 'Retirados Team',
    siglas: 'DRT',
    logo_url: '/images/teams/retirados-team.png',
    roster: ['Pepe', 'K1ng', 'Lyra', 'Dabli', 'Josufit'],
  },
  {
    nombre: 'Las Ratoncitas',
    siglas: 'LRC',
    logo_url: '/images/teams/las-ratoncitas.png',
    roster: ['xTunning', 'Toji Fushiguro', 'H i d e', 'Silori', 'Calerf'],
  },
  {
    nombre: 'La Puerta de Ornn',
    siglas: 'POR',
    logo_url: '/images/teams/la-puerta-de-ornn.png',
    roster: ['Vkv', 'Lechuga enfadada', 'Renzo', 'Molinete', 'Sasquatch'],
  },
  {
    nombre: 'Los Zorros Andinos',
    siglas: 'ZAU',
    logo_url: '/images/teams/los-zorros-andinos.png',
    roster: ['Fring Gustavo', 'German', 'Electro', 'MaryeMeryKk', 'Titani'],
  },
  {
    nombre: 'El Bigote de Braum',
    siglas: 'BBR',
    logo_url: '/images/teams/el-bigote-de-braum.png',
    roster: ['god of warwick', 'Itachi Acuarela', 'NecronomicON', 'Thrust', 'AguaDelSur'],
  },
  {
    nombre: 'Y2K',
    siglas: 'Y2K',
    logo_url: '/images/teams/y2k.png',
    roster: ['AmoIsrael', 'HakiD', 'lehuvia', 'El Rey de Voxer', 'come hover'],
  },
  {
    nombre: 'Team Lane Gap',
    siglas: 'TLG',
    logo_url: '/images/teams/team-lane-gap.png',
    roster: ['GauchitoMc', 'Reikshadow', 'Yo soy Avex', 'Wh0', 'Sas'],
  },
  {
    nombre: 'Zitroneta',
    siglas: 'ZTA',
    logo_url: '/images/teams/zitroneta.png',
    roster: ['CesarAleja', 'Mrping', 'HeymØr', 'Zitro', 'StrawbRage'],
  },
  {
    nombre: 'Super Sangre Joven',
    siglas: 'SSJ',
    logo_url: '/images/teams/super-sangre-joven.png',
    roster: ['Duqal', 'Funky Dog', 'Nobody', 'Lac', 'Chirola'],
  },
  {
    nombre: 'The Order',
    siglas: 'ORD',
    logo_url: '/images/teams/the-order.png',
    roster: ['Naranja Noxiana', 'SaileS', 'Floch', 'Gatito Rabiosa', 'ElMagoPeluca'],
  },
  {
    nombre: 'Tango Esports',
    siglas: 'TGE',
    logo_url: '/images/teams/tango-esports.png',
    roster: ['Shapa', 'Eckne', 'Roman', 'Nagi', 'Tichoundrius'],
  },
  {
    nombre: 'Legacy Warriors',
    siglas: 'LW',
    logo_url: '/images/teams/legacy-warriors.png',
    roster: ['Remakee', 'Torriani', 'Marquéz', 'Maximo cozzetti', 'Arsénico'],
  },
  {
    nombre: 'Coven Abyss',
    siglas: 'CVA',
    logo_url: '/images/teams/coven-abyss.png',
    roster: ['HammeR', 'Shin', 'King', 'Jim hawkins', 'Principe'],
  },
  {
    nombre: 'EL SANTUARIO GAMING',
    siglas: 'ESG',
    logo_url: '/images/teams/el-santuario-gaming.png',
    roster: ['Silence Work', 'SasuEvil', '762', '066619', 'Jossesinho'],
  },
  {
    nombre: 'Eternal Paputs',
    siglas: 'PAPU',
    logo_url: '/images/teams/eternal-paputs.png',
  },
  {
    nombre: 'Rebels 4 Glory',
    siglas: 'R4G',
    logo_url: '/images/teams/rebels-4-glory.png',
    roster: ['Rebel Queen', 'Astra', 'Zoez', 'I Am Rayzen', 'MasturSion'],
  },
]

const ROLES: RolJuego[] = ['TOP', 'JUNGLE', 'MID', 'ADC', 'SUPPORT']

const SUMMONER_PREFIXES = [
  'Kaelen',
  'Ragnar',
  'Zedric',
  'Valkor',
  'Lyra',
  'Noxus',
  'Soren',
  'Draven',
  'Thalor',
  'Kira',
  'Auron',
  'Bram',
  'Caelum',
  'Dante',
  'Elowen',
  'Fenrir',
]

const CHAMP_POOLS: Record<RolJuego, string[]> = {
  TOP: ['Aatrox', 'Darius', 'Gnar', 'Renekton', 'KSante', 'Camille'],
  JUNGLE: ['LeeSin', 'Viego', 'JarvanIV', 'Sejuani', 'Vi', 'Nidalee'],
  MID: ['Ahri', 'Yasuo', 'Orianna', 'Syndra', 'Azir', 'Viktor'],
  ADC: ['Jinx', 'Kaisa', 'Ezreal', 'Caitlyn', 'Xayah', 'Aphelios'],
  SUPPORT: ['Thresh', 'Nautilus', 'Leona', 'Lulu', 'Rakan', 'Nami'],
  FILL: ['Aatrox', 'Ahri', 'Jinx', 'Thresh', 'LeeSin'],
}

function makeUuid(prefix: string, index: number): string {
  const hex = index.toString(16).padStart(12, '0')
  return `${prefix}-0000-4000-8000-${hex}`
}

function addMs(base: Date, ms: number): string {
  return new Date(base.getTime() + ms).toISOString()
}

export function createSeedData(): LocalDbSchema {
  const now = new Date()
  const DAY = 24 * 60 * 60 * 1000
  const HOUR = 60 * 60 * 1000
  const MIN = 60 * 1000

  const torneoId = makeUuid('10000000', 1)
  const torneos: Torneo[] = [
    {
      id: torneoId,
      nombre: 'Copa Punilla Deers — Edición 2026',
      descripcion:
        'Torneo oficial Bo1 eliminación directa desde Octavos con 16 escuadras regionales.',
      fecha_inicio: new Date(now.getTime() - 7 * DAY).toISOString().slice(0, 10),
      fecha_fin: null,
      estado: 'EN_CURSO',
      activo: true,
      precio_inscripcion: 15000,
      inscripciones_abiertas: true,
      created_at: addMs(now, -10 * DAY),
    },
  ]

  const equipos: Equipo[] = TEAMS_SEED.map((t, idx) => ({
    id: makeUuid('20000000', idx + 1),
    nombre: t.nombre,
    siglas: t.siglas,
    logo_url: t.logo_url,
    created_at: addMs(now, -9 * DAY),
  }))

  const torneo_equipos: TorneoEquipoRow[] = equipos.map((eq, idx) => ({
    torneo_id: torneoId,
    equipo_id: eq.id,
    fecha_inscripcion: addMs(now, -8 * DAY + idx * MIN),
  }))

  const jugadores: Jugador[] = []
  let playerSeq = 1

  for (let tIdx = 0; tIdx < equipos.length; tIdx++) {
    const equipo = equipos[tIdx]
    const prefix = SUMMONER_PREFIXES[tIdx % SUMMONER_PREFIXES.length]
    for (let rIdx = 0; rIdx < ROLES.length; rIdx++) {
      const rol = ROLES[rIdx]
      const suffix = rol === 'JUNGLE' ? 'JGL' : rol === 'SUPPORT' ? 'SUP' : rol
      const customName = TEAMS_SEED[tIdx]?.roster?.[rIdx]
      jugadores.push({
        id: makeUuid('30000000', playerSeq),
        nombre_invocador: customName ?? `${prefix}${suffix}#LAS`,
        puuid: null,
        rol_juego: rol,
        tipo_rol: 'TITULAR',
        rango_actual: null,
        equipo_id: equipo.id,
        created_at: addMs(now, -8 * DAY),
      })
      playerSeq += 1
    }
  }

  // Dos agentes libres para probar fichajes desde el panel admin
  jugadores.push(
    {
      id: makeUuid('30000000', playerSeq++),
      nombre_invocador: 'FreeTop#LAS',
      puuid: null,
      rol_juego: 'TOP',
      tipo_rol: 'TITULAR',
      rango_actual: null,
      equipo_id: null,
      created_at: addMs(now, -5 * DAY),
    },
    {
      id: makeUuid('30000000', playerSeq++),
      nombre_invocador: 'ShadowSub#LAS',
      puuid: null,
      rol_juego: 'MID',
      tipo_rol: 'SUPLENTE',
      rango_actual: null,
      equipo_id: null,
      created_at: addMs(now, -5 * DAY),
    }
  )

  const teamBySiglas = (siglas: string): string => {
    const found = equipos.find((e) => e.siglas === siglas)
    if (!found) throw new Error(`Equipo no encontrado: ${siglas}`)
    return found.id
  }

  const partidas: Partida[] = [
    // OCTAVOS ALA IZQUIERDA (#1..#4)
    {
      id: makeUuid('40000000', 1),
      torneo_id: torneoId,
      equipo_azul_id: teamBySiglas('PAPU'),
      equipo_rojo_id: teamBySiglas('SSJ'),
      ganador_id: teamBySiglas('SSJ'),
      fecha_partida: addMs(now, -4 * DAY - 2 * HOUR),
      fase_torneo: 'Octavos',
      posicion_bracket: 1,
      estado: 'FINALIZADO',
      vod_url: 'https://www.youtube.com/@Nachopunto2',
      riot_match_id: null,
      duracion_segundos: 1945,
      created_at: addMs(now, -7 * DAY),
    },
    {
      id: makeUuid('40000000', 2),
      torneo_id: torneoId,
      equipo_azul_id: teamBySiglas('LRC'),
      equipo_rojo_id: teamBySiglas('BBR'),
      ganador_id: teamBySiglas('LRC'),
      fecha_partida: addMs(now, -4 * DAY),
      fase_torneo: 'Octavos',
      posicion_bracket: 2,
      estado: 'FINALIZADO',
      vod_url: 'https://www.youtube.com/@Nachopunto2',
      riot_match_id: null,
      duracion_segundos: 2110,
      created_at: addMs(now, -7 * DAY),
    },
    {
      id: makeUuid('40000000', 3),
      torneo_id: torneoId,
      equipo_azul_id: teamBySiglas('TLG'),
      equipo_rojo_id: teamBySiglas('LW'),
      ganador_id: teamBySiglas('LW'),
      fecha_partida: addMs(now, -3 * DAY - 2 * HOUR),
      fase_torneo: 'Octavos',
      posicion_bracket: 3,
      estado: 'FINALIZADO',
      vod_url: 'https://www.youtube.com/@Nachopunto2',
      riot_match_id: null,
      duracion_segundos: 1860,
      created_at: addMs(now, -7 * DAY),
    },
    {
      id: makeUuid('40000000', 4),
      torneo_id: torneoId,
      equipo_azul_id: teamBySiglas('ZTA'),
      equipo_rojo_id: teamBySiglas('DRT'),
      ganador_id: teamBySiglas('DRT'),
      fecha_partida: addMs(now, -3 * DAY),
      fase_torneo: 'Octavos',
      posicion_bracket: 4,
      estado: 'FINALIZADO',
      vod_url: 'https://www.youtube.com/@Nachopunto2',
      riot_match_id: null,
      duracion_segundos: 2235,
      created_at: addMs(now, -7 * DAY),
    },
    // OCTAVOS ALA DERECHA (#5..#8)
    {
      id: makeUuid('40000000', 5),
      torneo_id: torneoId,
      equipo_azul_id: teamBySiglas('ESG'),
      equipo_rojo_id: teamBySiglas('CVA'),
      ganador_id: teamBySiglas('CVA'),
      fecha_partida: addMs(now, -2 * DAY - 2 * HOUR),
      fase_torneo: 'Octavos',
      posicion_bracket: 5,
      estado: 'FINALIZADO',
      vod_url: 'https://www.youtube.com/@Nachopunto2',
      riot_match_id: null,
      duracion_segundos: 1980,
      created_at: addMs(now, -7 * DAY),
    },
    {
      id: makeUuid('40000000', 6),
      torneo_id: torneoId,
      equipo_azul_id: teamBySiglas('TGE'),
      equipo_rojo_id: teamBySiglas('Y2K'),
      ganador_id: teamBySiglas('TGE'),
      fecha_partida: addMs(now, -2 * DAY),
      fase_torneo: 'Octavos',
      posicion_bracket: 6,
      estado: 'FINALIZADO',
      vod_url: 'https://www.youtube.com/@Nachopunto2',
      riot_match_id: null,
      duracion_segundos: 2050,
      created_at: addMs(now, -7 * DAY),
    },
    {
      id: makeUuid('40000000', 7),
      torneo_id: torneoId,
      equipo_azul_id: teamBySiglas('ORD'),
      equipo_rojo_id: teamBySiglas('R4G'),
      ganador_id: null,
      fecha_partida: addMs(now, 2 * HOUR),
      fase_torneo: 'Octavos',
      posicion_bracket: 7,
      estado: 'PROGRAMADO',
      vod_url: null,
      riot_match_id: null,
      duracion_segundos: 0,
      created_at: addMs(now, -7 * DAY),
    },
    {
      id: makeUuid('40000000', 8),
      torneo_id: torneoId,
      equipo_azul_id: teamBySiglas('POR'),
      equipo_rojo_id: teamBySiglas('ZAU'),
      ganador_id: teamBySiglas('POR'),
      fecha_partida: addMs(now, -1 * DAY),
      fase_torneo: 'Octavos',
      posicion_bracket: 8,
      estado: 'FINALIZADO',
      vod_url: 'https://www.youtube.com/@Nachopunto2',
      riot_match_id: null,
      duracion_segundos: 1890,
      created_at: addMs(now, -7 * DAY),
    },
    // CUARTOS DE FINAL (#1..#4)
    {
      id: makeUuid('40000000', 9),
      torneo_id: torneoId,
      equipo_azul_id: teamBySiglas('SSJ'),
      equipo_rojo_id: teamBySiglas('LRC'),
      ganador_id: null,
      fecha_partida: addMs(now, 2 * DAY),
      fase_torneo: 'Cuartos',
      posicion_bracket: 1,
      estado: 'PROGRAMADO',
      vod_url: null,
      riot_match_id: null,
      duracion_segundos: 0,
      created_at: addMs(now, -7 * DAY),
    },
    {
      id: makeUuid('40000000', 10),
      torneo_id: torneoId,
      equipo_azul_id: teamBySiglas('LW'),
      equipo_rojo_id: teamBySiglas('DRT'),
      ganador_id: null,
      fecha_partida: addMs(now, 2 * DAY + 2 * HOUR),
      fase_torneo: 'Cuartos',
      posicion_bracket: 2,
      estado: 'PROGRAMADO',
      vod_url: null,
      riot_match_id: null,
      duracion_segundos: 0,
      created_at: addMs(now, -7 * DAY),
    },
    {
      id: makeUuid('40000000', 11),
      torneo_id: torneoId,
      equipo_azul_id: teamBySiglas('CVA'),
      equipo_rojo_id: teamBySiglas('TGE'),
      ganador_id: null,
      fecha_partida: addMs(now, 3 * DAY),
      fase_torneo: 'Cuartos',
      posicion_bracket: 3,
      estado: 'PROGRAMADO',
      vod_url: null,
      riot_match_id: null,
      duracion_segundos: 0,
      created_at: addMs(now, -7 * DAY),
    },
    {
      id: makeUuid('40000000', 12),
      torneo_id: torneoId,
      equipo_azul_id: null,
      equipo_rojo_id: teamBySiglas('POR'),
      ganador_id: null,
      fecha_partida: addMs(now, 3 * DAY + 2 * HOUR),
      fase_torneo: 'Cuartos',
      posicion_bracket: 4,
      estado: 'PROGRAMADO',
      vod_url: null,
      riot_match_id: null,
      duracion_segundos: 0,
      created_at: addMs(now, -7 * DAY),
    },
    // SEMIFINAL (#1..#2)
    {
      id: makeUuid('40000000', 13),
      torneo_id: torneoId,
      equipo_azul_id: null,
      equipo_rojo_id: null,
      ganador_id: null,
      fecha_partida: addMs(now, 8 * DAY),
      fase_torneo: 'Semifinal',
      posicion_bracket: 1,
      estado: 'PROGRAMADO',
      vod_url: null,
      riot_match_id: null,
      duracion_segundos: 0,
      created_at: addMs(now, -7 * DAY),
    },
    {
      id: makeUuid('40000000', 14),
      torneo_id: torneoId,
      equipo_azul_id: null,
      equipo_rojo_id: null,
      ganador_id: null,
      fecha_partida: addMs(now, 8 * DAY + 2 * HOUR),
      fase_torneo: 'Semifinal',
      posicion_bracket: 2,
      estado: 'PROGRAMADO',
      vod_url: null,
      riot_match_id: null,
      duracion_segundos: 0,
      created_at: addMs(now, -7 * DAY),
    },
    // GRAN FINAL (#1)
    {
      id: makeUuid('40000000', 15),
      torneo_id: torneoId,
      equipo_azul_id: null,
      equipo_rojo_id: null,
      ganador_id: null,
      fecha_partida: addMs(now, 14 * DAY),
      fase_torneo: 'Final',
      posicion_bracket: 1,
      estado: 'PROGRAMADO',
      vod_url: null,
      riot_match_id: null,
      duracion_segundos: 0,
      created_at: addMs(now, -7 * DAY),
    },
  ]

  // Estadísticas para todas las partidas FINALIZADO (7 duelos de Octavos)
  const estadisticas: Estadistica[] = []
  let statSeq = 1
  const finishedMatches = partidas.filter((p) => p.estado === 'FINALIZADO')

  for (let mIdx = 0; mIdx < finishedMatches.length; mIdx++) {
    const match = finishedMatches[mIdx]
    const teamIds = [match.equipo_azul_id!, match.equipo_rojo_id!]

    for (let sideIdx = 0; sideIdx < teamIds.length; sideIdx++) {
      const teamId = teamIds[sideIdx]
      const won = match.ganador_id === teamId
      const roster = jugadores.filter((j) => j.equipo_id === teamId)

      for (let rIdx = 0; rIdx < roster.length; rIdx++) {
        const player = roster[rIdx]
        const rol = (player.rol_juego ?? 'FILL') as RolJuego
        const pool = CHAMP_POOLS[rol] || CHAMP_POOLS.FILL
        const champion = pool[(mIdx + sideIdx) % pool.length]

        const baseKills = won ? 5 + ((rIdx * 2 + mIdx) % 5) : 1 + ((rIdx + mIdx) % 3)
        const baseDeaths = won ? 1 + ((rIdx + mIdx) % 3) : 4 + ((rIdx * 2) % 4)
        const baseAssists = won ? 7 + ((rIdx * 3) % 7) : 3 + (rIdx % 4)
        const csMin = rol === 'SUPPORT' ? 1.4 : Number((6.6 + ((rIdx + mIdx) % 4) * 0.55).toFixed(2))
        const dmgMin = rol === 'SUPPORT' ? 260 + rIdx * 20 : 520 + (won ? 180 : 60) + rIdx * 35

        estadisticas.push({
          id: makeUuid('50000000', statSeq++),
          partida_id: match.id,
          jugador_id: player.id,
          equipo_id: teamId,
          rol,
          champion_name: champion,
          kills: baseKills,
          deaths: baseDeaths,
          assists: baseAssists,
          cs_min: csMin,
          dmg_min: dmgMin,
          win: won,
          created_at: match.fecha_partida,
        })
      }
    }
  }

  // Predicciones de muestra en los cruces confirmados (Octavos #1..#8 + Cuartos #1..#3)
  const predicciones: Prediccion[] = []
  const sampleUsers = [
    { key: 'seed-user-1', name: 'SantiGG', picks: [1, 0, 1, 1, 1, 0, 0, 0, 0, 1, 0] },
    { key: 'seed-user-2', name: 'NachoCast', picks: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1] },
    { key: 'seed-user-3', name: 'PunillaFan', picks: [0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 1] },
    { key: 'seed-user-4', name: 'FakerDeCordoba', picks: [1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 0] },
    { key: 'seed-user-5', name: 'DeersAnalyst', picks: [0, 0, 1, 1, 1, 0, 1, 0, 0, 1, 0] },
  ]

  const confirmedMatches = partidas.filter((m) => m.equipo_azul_id && m.equipo_rojo_id)
  let predSeq = 1
  for (const user of sampleUsers) {
    for (let mIdx = 0; mIdx < confirmedMatches.length; mIdx++) {
      const match = confirmedMatches[mIdx]
      const chosenId =
        user.picks[mIdx % user.picks.length] === 0
          ? match.equipo_azul_id!
          : match.equipo_rojo_id!
      predicciones.push({
        id: makeUuid('60000000', predSeq++),
        torneo_id: torneoId,
        partida_id: match.id,
        usuario_key: user.key,
        nombre_usuario: user.name,
        equipo_elegido_id: chosenId,
        created_at: addMs(now, -4 * DAY),
        updated_at: addMs(now, -4 * DAY),
      })
    }
  }

  return {
    torneos,
    equipos,
    torneo_equipos,
    jugadores,
    partidas,
    estadisticas,
    predicciones,
    inscripciones: [],
    inscripcion_jugadores: [],
    clips: [],
    usuarios_locales: [],
  }
}
