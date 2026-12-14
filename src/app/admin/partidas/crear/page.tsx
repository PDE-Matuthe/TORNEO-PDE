import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { getAllTorneos } from '@/lib/queries/torneos'
import { getAllEquipos, getEquiposByTorneo } from '@/lib/queries/equipos'
import type { Equipo } from '@/types/database'
import { CrearPartidaForm } from './CrearPartidaForm'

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
      <div className="flex items-center gap-3">
        <Link
          href="/admin/partidas"
          className="p-2 rounded-lg bg-brand-surface border border-brand-border text-brand-cream-muted hover:text-brand-cream-bright"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-2xl font-black uppercase italic text-brand-cream-bright">
          Programar Partida
        </h1>
      </div>

      <CrearPartidaForm
        torneos={torneos}
        equiposByTorneo={equiposByTorneo}
        allEquipos={allEquipos}
      />
    </div>
  )
}
