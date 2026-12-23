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

export interface RiotRankLookupResult {
  configured: boolean
  found: boolean
  puuid?: string
  gameName?: string
  tagLine?: string
  queueType?: 'RANKED_SOLO_5x5' | 'RANKED_FLEX_SR' | 'UNRANKED'
  rankLabel: string
  leaguePoints?: number
  error?: string
}

const TIER_TO_ES: Record<string, string> = {
  IRON: 'Hierro',
  BRONZE: 'Bronce',
  SILVER: 'Plata',
  GOLD: 'Oro',
  PLATINUM: 'Platino',
  EMERALD: 'Esmeralda',
  DIAMOND: 'Diamante',
  MASTER: 'Master',
  GRANDMASTER: 'Grandmaster',
  CHALLENGER: 'Challenger',
}

const APEX_TIERS = new Set(['MASTER', 'GRANDMASTER', 'CHALLENGER'])

function resolveRiotPlatform(): string {
  const raw = (process.env.RIOT_REGION || 'LA2').trim().toLowerCase()
  const known = ['la2', 'la1', 'br1', 'na1', 'euw1', 'eun1', 'kr', 'jp1', 'oc1']
  const match = known.find((k) => raw.startsWith(k))
  return match || 'la2'
}

function cleanRiotText(raw: string): string {
  return raw
    .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export async function lookupPlayerRankByRiotId(
  gameNameRaw: string,
  tagLineRaw: string
): Promise<RiotRankLookupResult> {
  const apiKey = process.env.RIOT_API_KEY?.trim()
  if (!isRiotApiConfigured() || !apiKey) {
    return {
      configured: false,
      found: false,
      rankLabel: 'Unranked',
    }
  }

  const gameName = cleanRiotText(gameNameRaw).replace(/#/g, '')
  const tagLine = cleanRiotText(tagLineRaw).replace(/#/g, '').replace(/\s+/g, '')

  if (gameName.length < 2 || tagLine.length < 2) {
    return {
      configured: true,
      found: false,
      rankLabel: 'Unranked',
      error: 'Ingresá Nick y TAG válidos.',
    }
  }

  try {
    // 1. Account-V1: obtener PUUID por Riot ID
    const accRes = await fetch(
      `https://${RIOT_CLUSTER}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`,
      {
        headers: { 'X-Riot-Token': apiKey },
        next: { revalidate: 300 },
        signal: AbortSignal.timeout(7000),
      }
    )

    if (accRes.status === 404) {
      return {
        configured: true,
        found: false,
        rankLabel: 'Unranked',
        error: 'No se encontró esa cuenta en Riot.',
      }
    }
    if (accRes.status === 401 || accRes.status === 403) {
      return {
        configured: false,
        found: false,
        rankLabel: 'Unranked',
        error: 'RIOT_API_KEY inválida o expirada.',
      }
    }
    if (!accRes.ok) {
      return {
        configured: true,
        found: false,
        rankLabel: 'Unranked',
        error: `Riot API respondió ${accRes.status}.`,
      }
    }

    const account = (await accRes.json()) as {
      puuid: string
      gameName: string
      tagLine: string
    }

    // 2. League-V4: obtener ELO directo por PUUID
    const platform = resolveRiotPlatform()
    const leagueRes = await fetch(
      `https://${platform}.api.riotgames.com/lol/league/v4/entries/by-puuid/${encodeURIComponent(account.puuid)}`,
      {
        headers: { 'X-Riot-Token': apiKey },
        next: { revalidate: 300 },
        signal: AbortSignal.timeout(7000),
      }
    )

    if (!leagueRes.ok) {
      return {
        configured: true,
        found: true,
        puuid: account.puuid,
        gameName: account.gameName,
        tagLine: account.tagLine,
        queueType: 'UNRANKED',
        rankLabel: 'Unranked',
      }
    }

    const entries = (await leagueRes.json()) as Array<{
      queueType: string
      tier?: string
      rank?: string
      leaguePoints?: number
    }>

    const solo = entries.find((e) => e.queueType === 'RANKED_SOLO_5x5')
    const flex = entries.find((e) => e.queueType === 'RANKED_FLEX_SR')
    const picked = solo || flex

    if (!picked || !picked.tier) {
      return {
        configured: true,
        found: true,
        puuid: account.puuid,
        gameName: account.gameName,
        tagLine: account.tagLine,
        queueType: 'UNRANKED',
        rankLabel: 'Unranked',
      }
    }

    const tierEs = TIER_TO_ES[picked.tier.toUpperCase()] || picked.tier
    const rankLabel = APEX_TIERS.has(picked.tier.toUpperCase())
      ? tierEs
      : `${tierEs} ${picked.rank || 'IV'}`.trim()

    return {
      configured: true,
      found: true,
      puuid: account.puuid,
      gameName: account.gameName,
      tagLine: account.tagLine,
      queueType:
        picked.queueType === 'RANKED_SOLO_5x5'
          ? 'RANKED_SOLO_5x5'
          : 'RANKED_FLEX_SR',
      rankLabel,
      leaguePoints: picked.leaguePoints ?? 0,
    }
  } catch {
    return {
      configured: true,
      found: false,
      rankLabel: 'Unranked',
      error: 'No se pudo consultar Riot API en este momento.',
    }
  }
}
