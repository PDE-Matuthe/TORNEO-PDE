import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { getAllTorneos } from '@/lib/queries/torneos'
import { getAllEquipos, getEquiposByTorneo } from '@/lib/queries/equipos'
import type { Equipo } from '@/types/database'
import { CrearPartidaForm } from './CrearPartidaForm'
import { ADMIN_BACK_BTN } from '@/components/admin/admin-styles'

export const dynamic = 'force-dynamic'

export default async function CrearPartidaPage() {
  const [torneos, allEquipos] = await Promise.all([
    getAllTorneos(),
    getAllEquipos(),
  ])

  const equiposEntries = await Promise.all(
    torneos.map(async (t) => [t.id, await getEquiposByTorneo(t.id)] as const)
  )
  const equiposByTorneo: Record<string, Equipo[]> = Object.fromEntries(equiposEntries)

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3.5">
        <Link href="/admin?tab=partidas" className={ADMIN_BACK_BTN}>
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-brand-cream-muted">
            Partidas // Programación
          </p>
          <h1 className="font-display text-3xl uppercase text-brand-cream-bright leading-none">
            Programar Partida
          </h1>
        </div>
      </div>

      <CrearPartidaForm
        torneos={torneos}
        equiposByTorneo={equiposByTorneo}
        allEquipos={allEquipos}
      />
    </div>
  )
}
