import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { getAllEquipos } from '@/lib/queries/equipos'
import { CrearJugadorForm } from './CrearJugadorForm'

export const dynamic = 'force-dynamic'

export default async function CrearJugadorPage() {
  const equipos = await getAllEquipos()

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/jugadores"
          className="p-2 rounded-lg bg-brand-surface border border-brand-border text-brand-cream-muted hover:text-brand-cream-bright"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-2xl font-black uppercase italic text-brand-cream-bright">
          Crear Jugador
        </h1>
      </div>

      <CrearJugadorForm equipos={equipos} />
    </div>
  )
}
