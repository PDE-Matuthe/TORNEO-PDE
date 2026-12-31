export type ClipPlatform = 'TikTok' | 'Shorts' | 'Reels'
export type ClipCategory = 'Copa PDE' | 'Graciosos' | 'Jugadas'
export type ClipStatus = 'Aprobado' | 'Récord actual' | 'Ganador'

export interface ViralClip {
  id: string
  titulo: string
  creadorHandle: string
  plataforma: ClipPlatform
  categoria: ClipCategory
  estado: ClipStatus
  vistasReportadas: number
  url: string
  thumbnailUrl?: string
  embedUrl?: string
  fechaPublicacion: string
}

export const CLIP_CONTEST_CONFIG = {
  premioARS: 100000,
  metaVistas: 150000,
  premioLabel: '$100.000',
  metaLabel: '150.000',
  notaReglamento: 'Bases completas en actualización',
} as const

export const CLIP_PLATFORMS: Array<'Todos' | ClipPlatform> = [
  'Todos',
  'TikTok',
  'Shorts',
  'Reels',
]

export const CLIP_CATEGORIES: Array<'Todas' | ClipCategory> = [
  'Todas',
  'Copa PDE',
  'Graciosos',
  'Jugadas',
]

/**
 * Datos mock tipados listos para reemplazar por una query a Supabase o API propia
 * (por ejemplo: getApprovedClips() desde src/lib/queries/clips.ts).
 *
 * Para probar el estado vacío ("Todavía no hay clips aprobados; sé el primero en mandar el tuyo"),
 * dejá este array vacío o usá el filtro/buscador sin coincidencias.
 */
export const MOCK_APPROVED_CLIPS: ViralClip[] = [
  {
    id: 'clip-mock-1',
    titulo: 'Pentakill en el río que dio vuelta la serie en Octavos',
    creadorHandle: '@punillacaster',
    plataforma: 'Shorts',
    categoria: 'Jugadas',
    estado: 'Récord actual',
    vistasReportadas: 42800,
    url: 'https://www.youtube.com/@Nachopunto2',
    thumbnailUrl: 'https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Yasuo_0.jpg',
    fechaPublicacion: 'Hace 2 días',
  },
  {
    id: 'clip-mock-2',
    titulo: 'El momento exacto donde el caster se quedó sin voz',
    creadorHandle: '@clips.pde',
    plataforma: 'TikTok',
    categoria: 'Graciosos',
    estado: 'Aprobado',
    vistasReportadas: 18400,
    url: 'https://www.tiktok.com/',
    thumbnailUrl: 'https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Draven_0.jpg',
    fechaPublicacion: 'Hace 3 días',
  },
  {
    id: 'clip-mock-3',
    titulo: 'Así se vivió la previa de la Copa PDE desde el stream',
    creadorHandle: '@torneopde.ok',
    plataforma: 'Reels',
    categoria: 'Copa PDE',
    estado: 'Aprobado',
    vistasReportadas: 11250,
    url: 'https://www.instagram.com/',
    thumbnailUrl: 'https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Aatrox_0.jpg',
    fechaPublicacion: 'Hace 4 días',
  },
]

export const CLIP_RULES_PLACEHOLDERS: Array<{
  code: string
  titulo: string
  detalle: string
}> = [
  {
    code: '01',
    titulo: 'Fechas y vigencia del concurso',
    detalle:
      '[COMPLETAR: Fecha y hora exacta de inicio y cierre de recepción de clips para la edición actual de la Copa PDE.]',
  },
  {
    code: '02',
    titulo: 'Hashtags y menciones obligatorias',
    detalle:
      '[COMPLETAR: Hashtags requeridos en la descripción del video (ej. #CopaPDE, #PunillaDeers) y cuenta oficial a etiquetar en TikTok, YouTube Shorts o Instagram Reels.]',
  },
  {
    code: '03',
    titulo: 'Validación de métricas y vistas',
    detalle:
      '[COMPLETAR: Cómo se acreditan las 150.000 visualizaciones orgánicas (captura de estadísticas/analytics, video en vivo, verificación por el staff antes de otorgar el premio).]',
  },
  {
    code: '04',
    titulo: 'Exclusiones y descalificación',
    detalle:
      '[COMPLETAR: Prohibición de bots, pauta paga o vistas artificiales; contenido ofensivo o ajeno al evento; reglas sobre cuentas privadas o eliminadas.]',
  },
  {
    code: '05',
    titulo: 'Entrega del premio único',
    detalle:
      '[COMPLETAR: Medio de pago (transferencia bancaria / Mercado Pago), plazo de entrega al primer creador validado y documentación requerida.]',
  },
]

export function formatViewsAR(views: number): string {
  return new Intl.NumberFormat('es-AR').format(views)
}
