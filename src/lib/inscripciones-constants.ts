export const MAX_EQUIPOS_TORNEO = 32
export const TITULARES_OBLIGATORIOS = 5
export const MAX_SUPLENTES = 2
export const MIN_SIGLAS_LEN = 2
export const MAX_SIGLAS_LEN = 3

export type RolJuego = 'TOP' | 'JUNGLE' | 'MID' | 'ADC' | 'SUPPORT' | 'FILL'
export type InscripcionEstado = 'PENDIENTE_PAGO' | 'PENDIENTE' | 'APROBADO' | 'RECHAZADO'

export const ROLE_OPTIONS: RolJuego[] = ['TOP', 'JUNGLE', 'MID', 'ADC', 'SUPPORT', 'FILL']
export const DEFAULT_STARTER_ROLES: RolJuego[] = ['TOP', 'JUNGLE', 'MID', 'ADC', 'SUPPORT']

export const RANK_OPTIONS: string[] = [
  'Unranked',
  'Hierro IV', 'Hierro III', 'Hierro II', 'Hierro I',
  'Bronce IV', 'Bronce III', 'Bronce II', 'Bronce I',
  'Plata IV', 'Plata III', 'Plata II', 'Plata I',
  'Oro IV', 'Oro III', 'Oro II', 'Oro I',
  'Platino IV', 'Platino III', 'Platino II', 'Platino I',
  'Esmeralda IV', 'Esmeralda III', 'Esmeralda II', 'Esmeralda I',
  'Diamante IV', 'Diamante III', 'Diamante II', 'Diamante I',
  'Master',
  'Grandmaster',
  'Challenger',
]

export const PROVINCIAS_AR: string[] = [
  'Buenos Aires',
  'CABA',
  'Catamarca',
  'Chaco',
  'Chubut',
  'Córdoba',
  'Corrientes',
  'Entre Ríos',
  'Formosa',
  'Jujuy',
  'La Pampa',
  'La Rioja',
  'Mendoza',
  'Misiones',
  'Neuquén',
  'Río Negro',
  'Salta',
  'San Juan',
  'San Luis',
  'Santa Cruz',
  'Santa Fe',
  'Santiago del Estero',
  'Tierra del Fuego',
  'Tucumán',
  'Otro país (Chile / Uruguay / Paraguay / etc.)',
]

/**
 * Elimina caracteres invisibles Unicode (como \u2066 y \u2069 copiados del cliente de LoL)
 * y normaliza espacios múltiples.
 */
export function sanitizeRiotText(raw: string): string {
  return raw
    .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function buildRiotId(gameNameRaw: string, tagRaw: string): {
  display: string
  normalized: string
  valid: boolean
} {
  const gameName = sanitizeRiotText(gameNameRaw).replace(/#/g, '')
  const tag = sanitizeRiotText(tagRaw).replace(/#/g, '').replace(/\s+/g, '')

  if (gameName.length < 2 || tag.length < 2 || tag.length > 6) {
    return {
      display: gameName && tag ? `${gameName}#${tag}` : gameName,
      normalized: '',
      valid: false,
    }
  }

  const display = `${gameName}#${tag}`
  const normalized = `${gameName.toLowerCase().replace(/\s+/g, '')}#${tag.toLowerCase()}`
  return { display, normalized, valid: true }
}

export function splitStoredRiotId(raw: string): { gameName: string; tag: string } {
  const clean = sanitizeRiotText(raw)
  const idx = clean.indexOf('#')
  if (idx === -1) return { gameName: clean, tag: '' }
  return {
    gameName: clean.slice(0, idx).trim(),
    tag: clean.slice(idx + 1).trim(),
  }
}

export function formatARS(amount: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(amount)
}
