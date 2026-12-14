const CHAMPION_EXCEPTIONS: Record<string, string> = {
  Wukong: 'MonkeyKing',
  'Renata Glasc': 'Renata',
  Renata: 'Renata',
  'Nunu & Willump': 'Nunu',
  Nunu: 'Nunu',
  "Bel'Veth": 'Belveth',
  "Kai'Sa": 'Kaisa',
  "Kha'Zix": 'Khazix',
  "Vel'Koz": 'Velkoz',
  "Cho'Gath": 'Chogath',
  LeBlanc: 'Leblanc',
  Fiddlesticks: 'Fiddlesticks',
  "K'Sante": 'KSante',
  'Dr. Mundo': 'DrMundo',
  "Kog'Maw": 'KogMaw',
  "Rek'Sai": 'RekSai',
  'Master Yi': 'MasterYi',
  'Jarvan IV': 'JarvanIV',
  'Lee Sin': 'LeeSin',
  'Xin Zhao': 'XinZhao',
  'Miss Fortune': 'MissFortune',
  'Twisted Fate': 'TwistedFate',
  'Tahm Kench': 'TahmKench',
  'Aurelion Sol': 'AurelionSol',
}

export const DEFAULT_DDRAGON_VERSION = '16.3.1'

export function getChampionDDragonId(name: string | null | undefined): string {
  if (!name) return 'Aatrox'
  const trimmed = name.trim()
  if (!trimmed) return 'Aatrox'
  return CHAMPION_EXCEPTIONS[trimmed] || trimmed.replace(/[\s'.]/g, '')
}

export function getChampionIconUrl(
  name: string | null | undefined,
  version: string = DEFAULT_DDRAGON_VERSION
): string {
  const id = getChampionDDragonId(name)
  return `https://ddragon.leagueoflegends.com/cdn/${version}/img/champion/${id}.png`
}

export function getChampionCenteredUrl(name: string | null | undefined): string {
  const id = getChampionDDragonId(name)
  return `https://ddragon.leagueoflegends.com/cdn/img/champion/centered/${id}_0.jpg`
}

export function getChampionSplashUrl(name: string | null | undefined): string {
  const id = getChampionDDragonId(name)
  return `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${id}_0.jpg`
}
