import Link from 'next/link'
import { ClipboardList, Edit, Plus, Trash2 } from 'lucide-react'
import { getAllTorneos, getTorneoActivo } from '@/lib/queries/torneos'
import { getAllPartidas } from '@/lib/queries/partidas'
import { formatFechaCortaAR, formatHoraAR } from '@/lib/format'
import { deletePartidaAction, updatePosicionBracketAction } from '@/actions/partidas'

export const dynamic = 'force-dynamic'

export default async function AdminPartidasPage({
  searchParams,
}: {
  searchParams: Promise<{
    torneo?: string
    fase?: string
    success?: string
    error?: string
  }>
}) {
  const { torneo, fase, success, error } = await searchParams
  const [torneos, torneoActivo] = await Promise.all([
    getAllTorneos(),
    getTorneoActivo(),
  ])

  const filtroTorneo = torneo || torneoActivo?.id || 'todos'
  const filtroFase = fase || 'todas'

  const partidas = await getAllPartidas({
    torneoId: filtroTorneo,
    fase: filtroFase,
  })

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase italic text-brand-cream-bright">
            Partidas
          </h1>
          <p className="text-sm text-brand-cream-muted">
            Calendario, llaves y carga de resultados 5v5.
          </p>
        </div>
        <Link
          href="/admin/partidas/crear"
          className="bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt text-xs font-black uppercase tracking-wider px-4 py-2.5 rounded-lg inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Programar Partida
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

      <form
        method="GET"
        className="bg-brand-surface border border-brand-border rounded-xl p-4 flex flex-wrap gap-3 items-end"
      >
        <div>
          <label className="block text-[10px] font-bold uppercase text-brand-cream-muted mb-1">
            Torneo
          </label>
          <select
            name="torneo"
            defaultValue={filtroTorneo}
            className="bg-brand-surface-alt border border-brand-border rounded-lg px-3 py-2 text-xs text-brand-cream"
          >
            <option value="todos">Todos los torneos</option>
            {torneos.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nombre} {t.activo ? '(Activo)' : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase text-brand-cream-muted mb-1">
            Fase
          </label>
          <select
            name="fase"
            defaultValue={filtroFase}
            className="bg-brand-surface-alt border border-brand-border rounded-lg px-3 py-2 text-xs text-brand-cream"
          >
            <option value="todas">Todas las fases</option>
            <option value="Octavos">Octavos</option>
            <option value="Cuartos">Cuartos</option>
            <option value="Semifinal">Semifinal</option>
            <option value="Final">Final</option>
            <option value="Dieciseisavos">Dieciseisavos</option>
          </select>
        </div>

        <button
          type="submit"
          className="bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt text-xs font-black uppercase px-4 py-2 rounded-lg"
        >
          Filtrar
        </button>
      </form>

      <div className="bg-brand-surface border border-brand-border rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-brand-surface-alt text-xs uppercase text-brand-cream-muted border-b border-brand-border">
            <tr>
              <th className="p-4">Fecha</th>
              <th className="p-4">Enfrentamiento</th>
              <th className="p-4">Fase</th>
              <th className="p-4">Pos. Llave</th>
              <th className="p-4">Estado</th>
              <th className="p-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border">
            {partidas.map((p) => (
              <tr key={p.id} className="hover:bg-brand-surface-alt/40">
                <td className="p-4 whitespace-nowrap text-xs text-brand-cream-muted">
                  <div className="font-bold text-brand-cream-bright">
                    {formatFechaCortaAR(p.fecha_partida)}
                  </div>
                  <div>{formatHoraAR(p.fecha_partida)} hs</div>
                </td>
                <td className="p-4">
                  <div className="font-bold text-brand-cream-bright">
                    {p.equipo_azul?.nombre || 'Por definir'}{' '}
                    <span className="text-brand-cream-muted italic mx-1">vs</span>{' '}
                    {p.equipo_rojo?.nombre || 'Por definir'}
                  </div>
                  <div className="text-[11px] text-brand-cream-muted">
                    {p.torneo?.nombre}
                  </div>
                </td>
                <td className="p-4 text-xs font-bold uppercase text-brand-cream-muted">
                  {p.fase_torneo}
                </td>
                <td className="p-4">
                  <form
                    action={updatePosicionBracketAction.bind(null, p.id)}
                    className="inline-flex items-center gap-1"
                  >
                    <input type="hidden" name="torneo_actual" value={filtroTorneo} />
                    <input type="hidden" name="fase_actual" value={filtroFase} />
                    <input
                      type="number"
                      name="posicion_bracket"
                      defaultValue={p.posicion_bracket ?? ''}
                      min={1}
                      max={16}
                      className="w-14 bg-brand-surface-alt border border-brand-border rounded px-2 py-1 text-xs text-center text-brand-cream"
                    />
                    <button
                      type="submit"
                      className="text-[10px] font-black px-2 py-1 rounded bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt"
                    >
                      OK
                    </button>
                  </form>
                </td>
                <td className="p-4">
                  <span
                    className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                      p.estado === 'EN_VIVO'
                        ? 'bg-brand-cream text-brand-surface-alt animate-pulse'
                        : p.estado === 'FINALIZADO'
                          ? 'bg-emerald-950 text-emerald-200 border border-emerald-700'
                          : 'bg-brand-surface-alt text-brand-cream-muted border border-brand-border'
                    }`}
                  >
                    {p.estado}
                  </span>
                </td>
                <td className="p-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      href={`/admin/partidas/${p.id}/cargar`}
                      className="px-2.5 py-1.5 rounded bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt text-xs font-black inline-flex items-center gap-1"
                      title="Cargar planilla 5v5"
                    >
                      <ClipboardList className="w-3.5 h-3.5" /> Planilla
                    </Link>
                    <Link
                      href={`/admin/partidas/${p.id}/editar`}
                      className="p-2 rounded bg-brand-surface-alt hover:bg-brand-border text-brand-cream"
                      title="Editar configuración"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </Link>
                    <form action={deletePartidaAction.bind(null, p.id)}>
                      <button
                        type="submit"
                        className="p-2 rounded bg-brand-surface-alt hover:bg-brand-cream text-brand-cream-muted hover:text-brand-surface-alt"
                        title="Eliminar partida"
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

        {partidas.length === 0 && (
          <div className="text-center py-12 text-brand-cream-muted text-sm">
            No se encontraron partidas con los filtros seleccionados.
          </div>
        )}
      </div>
    </div>
  )
}
