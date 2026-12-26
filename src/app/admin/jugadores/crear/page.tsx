import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { getAllEquipos } from '@/lib/queries/equipos'
import { CrearJugadorForm } from './CrearJugadorForm'
import { ADMIN_BACK_BTN } from '@/components/admin/admin-styles'

export const dynamic = 'force-dynamic'

export default async function CrearJugadorPage() {
  const equipos = await getAllEquipos()

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3.5">
        <Link href="/admin?tab=jugadores" className={ADMIN_BACK_BTN}>
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-brand-cream-muted">
            Jugadores // Alta Manual
          </p>
          <h1 className="font-display text-3xl uppercase text-brand-cream-bright leading-none">
            Crear Jugador
          </h1>
        </div>
      </div>

      <CrearJugadorForm equipos={equipos} />
    </div>
  )
}
