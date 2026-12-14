import { DEFAULT_YOUTUBE_CHANNEL_ID } from '@/lib/env'

export interface YoutubeVideo {
  id: string
  titulo: string
  link: string
  fecha: string
}

function decodeXmlEntities(text: string): string {
  return text
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
}

export async function getLatestYoutubeVideos(limit = 3): Promise<YoutubeVideo[]> {
  try {
    const response = await fetch(
      `https://www.youtube.com/feeds/videos.xml?channel_id=${DEFAULT_YOUTUBE_CHANNEL_ID}`,
      {
        next: { revalidate: 900 },
        signal: AbortSignal.timeout(3500),
      }
    )

    if (!response.ok) {
      return []
    }

    const xml = await response.text()
    const entryMatches = xml.match(/<entry>([\s\S]*?)<\/entry>/g) || []
    const videos: YoutubeVideo[] = []

    for (const entry of entryMatches.slice(0, limit)) {
      const idMatch = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)
      const titleMatch = entry.match(/<title>([\s\S]*?)<\/title>/)
      const publishedMatch = entry.match(/<published>([^<]+)<\/published>/)

      if (!idMatch || !titleMatch) continue

      const id = idMatch[1].trim()
      const titulo = decodeXmlEntities(titleMatch[1].trim())
      const fecha = publishedMatch
        ? new Date(publishedMatch[1]).toLocaleDateString('es-AR', {
            timeZone: 'America/Argentina/Cordoba',
          })
        : ''

      videos.push({
        id,
        titulo,
        link: `https://www.youtube.com/watch?v=${id}`,
        fecha,
      })
    }

    return videos
  } catch (error) {
    console.error('Error cargando feed de YouTube:', error)
    return []
  }
}
