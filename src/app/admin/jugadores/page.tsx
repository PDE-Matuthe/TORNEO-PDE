import Link from 'next/link'
import { Edit, Plus, Trash2 } from 'lucide-react'
import { getAllJugadores } from '@/lib/queries/jugadores'
import { deleteJugadorAction } from '@/actions/jugadores'

export const dynamic = 'force-dynamic'

export default async function AdminJugadoresPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>
}) {
  const { success, error } = await searchParams
  const jugadores = await getAllJugadores()

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black uppercase italic text-brand-cream-bright">
            Jugadores
          </h1>
          <p className="text-sm text-brand-cream-muted">
            Titulares, suplentes, coaches y agentes libres.
          </p>
        </div>
        <Link
          href="/admin/jugadores/crear"
          className="bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt text-xs font-black uppercase tracking-wider px-4 py-2.5 rounded-lg inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Nuevo Jugador
        </Link>
      </div>

      {success && (
        <div className="p-3 rounded-lg bg-emerald-950/70 border border-emerald-700 text-emerald-200 text-sm">
          {success}
        </div>
      )}
      {error && (
        <div className="p-3 rounded-lg bg-brand-surface-alt border border-brand-cream text-brand-cream-bright text-sm">
          {error}
        </div>
      )}

      <div className="bg-brand-surface border border-brand-border rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-brand-surface-alt text-xs uppercase text-brand-cream-muted border-b border-brand-border">
            <tr>
              <th className="p-4">Invocador</th>
              <th className="p-4">Equipo</th>
              <th className="p-4">Tipo</th>
              <th className="p-4">Posición</th>
              <th className="p-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border">
            {jugadores.map((j) => (
              <tr key={j.id} className="hover:bg-brand-surface-alt/50">
                <td className="p-4 font-bold text-brand-cream-bright">{j.nombre_invocador}</td>
                <td className="p-4 text-brand-cream-muted">
                  {j.equipo ? j.equipo.nombre : 'Agente Libre'}
                </td>
                <td className="p-4">
                  <span className="px-2 py-0.5 rounded bg-brand-surface-alt border border-brand-border text-xs font-bold text-brand-cream">
                    {j.tipo_rol}
                  </span>
                </td>
                <td className="p-4 text-brand-cream-bright font-bold">
                  {j.rol_juego || '-'}
                </td>
                <td className="p-4 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      href={`/admin/jugadores/${j.id}`}
                      className="p-2 rounded bg-brand-surface-alt hover:bg-brand-border text-brand-cream"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </Link>
                    <form action={deleteJugadorAction.bind(null, j.id)}>
                      <button
                        type="submit"
                        className="p-2 rounded bg-brand-surface-alt hover:bg-brand-cream text-brand-cream-muted hover:text-brand-surface-alt"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
