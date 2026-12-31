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

export const CLIP_CATEGORIES: Array<'Todas' | ClipCategory> = [
  'Todas',
  'Copa PDE',
  'Graciosos',
  'Jugadas',
]

/**
 * Clips destacados cargados con los canales oficiales:
 * - YouTube Shorts: Nacho Flores (https://www.youtube.com/@Nachopunto2/shorts)
 * - TikTok: @punilladears (https://www.tiktok.com/@punilladears)
 *
 * Listo para conectar a Supabase/API más adelante reemplazando este array.
 */
export const MOCK_APPROVED_CLIPS: ViralClip[] = [
  {
    id: 'clip-nacho-1',
    titulo: 'Short destacado de la Copa PDE — Nacho Flores',
    creadorHandle: '@Nachopunto2 (Nacho Flores)',
    plataforma: 'Shorts',
    categoria: 'Copa PDE',
    estado: 'Récord actual',
    vistasReportadas: 42800,
    url: 'https://www.youtube.com/@Nachopunto2/shorts',
    thumbnailUrl: 'https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Yasuo_0.jpg',
    fechaPublicacion: 'YouTube Shorts',
  },
  {
    id: 'clip-pde-tt-1',
    titulo: 'Clip oficial de Punilla Deers en TikTok',
    creadorHandle: '@punilladears',
    plataforma: 'TikTok',
    categoria: 'Graciosos',
    estado: 'Aprobado',
    vistasReportadas: 18400,
    url: 'https://www.tiktok.com/@punilladears',
    thumbnailUrl: 'https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Draven_0.jpg',
    fechaPublicacion: 'TikTok',
  },
  {
    id: 'clip-nacho-2',
    titulo: 'Mejor jugada casteada por Nacho Flores en el torneo',
    creadorHandle: '@Nachopunto2 (Nacho Flores)',
    plataforma: 'Shorts',
    categoria: 'Jugadas',
    estado: 'Aprobado',
    vistasReportadas: 15200,
    url: 'https://www.youtube.com/@Nachopunto2/shorts',
    thumbnailUrl: 'https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Aatrox_0.jpg',
    fechaPublicacion: 'YouTube Shorts',
  },
  {
    id: 'clip-pde-tt-2',
    titulo: 'Resumen y mejores momentos en @punilladears',
    creadorHandle: '@punilladears',
    plataforma: 'TikTok',
    categoria: 'Copa PDE',
    estado: 'Aprobado',
    vistasReportadas: 11900,
    url: 'https://www.tiktok.com/@punilladears',
    thumbnailUrl: 'https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Darius_0.jpg',
    fechaPublicacion: 'TikTok',
  },
  {
    id: 'clip-nacho-3',
    titulo: 'Reacción en vivo — Copa Punilla Deers',
    creadorHandle: '@Nachopunto2 (Nacho Flores)',
    plataforma: 'Shorts',
    categoria: 'Graciosos',
    estado: 'Aprobado',
    vistasReportadas: 8750,
    url: 'https://www.youtube.com/@Nachopunto2/shorts',
    thumbnailUrl: 'https://ddragon.leagueoflegends.com/cdn/img/champion/splash/LeeSin_0.jpg',
    fechaPublicacion: 'YouTube Shorts',
  },
  {
    id: 'clip-pde-tt-3',
    titulo: 'Teamfight clave del bracket — Punilla Deers',
    creadorHandle: '@punilladears',
    plataforma: 'TikTok',
    categoria: 'Jugadas',
    estado: 'Aprobado',
    vistasReportadas: 6400,
    url: 'https://www.tiktok.com/@punilladears',
    thumbnailUrl: 'https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Jinx_0.jpg',
    fechaPublicacion: 'TikTok',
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
