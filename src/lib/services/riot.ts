const RIOT_CLUSTER = 'americas'

export interface RiotImportedPlayerStat {
  summoner_name: string
  puuid: string
  kills: number
  deaths: number
  assists: number
  cs_min: number
  dmg_min: number
  champion_name: string
  win: boolean
  team: 'azul' | 'rojo'
  role: string
}

export interface RiotMatchImportResult {
  match_id: string
  duration_segundos: number
  timestamp: number
  game_mode: string
  stats: RiotImportedPlayerStat[]
}

export function isRiotApiConfigured(): boolean {
  const key = process.env.RIOT_API_KEY
  return Boolean(key && !key.startsWith('RGAPI-xxxx'))
}

function mapRiotRole(teamPosition?: string): string {
  switch (teamPosition) {
    case 'TOP':
      return 'TOP'
    case 'JUNGLE':
      return 'JUNGLE'
    case 'MIDDLE':
      return 'MID'
    case 'BOTTOM':
      return 'ADC'
    case 'UTILITY':
      return 'SUPPORT'
    default:
      return 'FILL'
  }
}

export async function importMatchStats(riotMatchId: string): Promise<RiotMatchImportResult> {
  const apiKey = process.env.RIOT_API_KEY
  if (!isRiotApiConfigured() || !apiKey) {
    throw new Error('RIOT_API_KEY no configurada en el servidor.')
  }

  const response = await fetch(
    `https://${RIOT_CLUSTER}.api.riotgames.com/lol/match/v5/matches/${encodeURIComponent(riotMatchId)}`,
    {
      headers: {
        'X-Riot-Token': apiKey,
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    }
  )

  if (response.status === 404) {
    throw new Error(`Partida no encontrada en Riot API: ${riotMatchId}`)
  }
  if (response.status === 403 || response.status === 401) {
    throw new Error('RIOT_API_KEY inválida o expirada.')
  }
  if (!response.ok) {
    throw new Error(`Error de Riot API (${response.status}).`)
  }

  const matchData = (await response.json()) as {
    info?: {
      gameDuration: number
      gameEndTimestamp: number
      gameMode: string
      participants: Array<{
        puuid: string
        riotIdGameName?: string
        riotIdTagLine?: string
        summonerName?: string
        teamPosition?: string
        kills: number
        deaths: number
        assists: number
        totalMinionsKilled: number
        neutralMinionsKilled: number
        totalDamageDealtToChampions: number
        championName: string
        win: boolean
        teamId: number
      }>
    }
  }

  if (!matchData.info?.participants) {
    throw new Error('Respuesta de Riot Match-V5 incompleta.')
  }

  const durationMin = Math.max(matchData.info.gameDuration / 60, 1)

  const stats: RiotImportedPlayerStat[] = matchData.info.participants.map((p) => {
    const gameName = p.riotIdGameName || p.summonerName || 'Desconocido'
    const tagLine = p.riotIdTagLine ? `#${p.riotIdTagLine}` : ''
    return {
      summoner_name: `${gameName}${tagLine}`,
      puuid: p.puuid,
      kills: p.kills,
      deaths: p.deaths,
      assists: p.assists,
      cs_min: Number(((p.totalMinionsKilled + p.neutralMinionsKilled) / durationMin).toFixed(2)),
      dmg_min: Number((p.totalDamageDealtToChampions / durationMin).toFixed(2)),
      champion_name: p.championName,
      win: p.win,
      team: p.teamId === 100 ? 'azul' : 'rojo',
      role: mapRiotRole(p.teamPosition),
    }
  })

  return {
    match_id: riotMatchId,
    duration_segundos: matchData.info.gameDuration,
    timestamp: matchData.info.gameEndTimestamp,
    game_mode: matchData.info.gameMode,
    stats,
  }
}
