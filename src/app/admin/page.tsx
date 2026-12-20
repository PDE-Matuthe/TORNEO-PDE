import Link from 'next/link'
import { Calendar, Plus, Shield, Trophy, UserCheck } from 'lucide-react'
import { getGlobalCounts, getTorneoActivo } from '@/lib/queries/torneos'
import { isRiotApiConfigured } from '@/lib/services/riot'

export const dynamic = 'force-dynamic'

export default async function AdminDashboardPage() {
  const [counts, torneoActivo] = await Promise.all([
    getGlobalCounts(),
    getTorneoActivo(),
  ])

  const riotReady = isRiotApiConfigured()

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase italic text-brand-cream-bright">
            Dashboard
          </h1>
          <p className="text-sm text-brand-cream-muted">
            Torneo activo:{' '}
            <span className="text-brand-cream-bright font-bold">
              {torneoActivo ? torneoActivo.nombre : 'Ninguno activo'}
            </span>
          </p>
        </div>

        <div className="flex gap-3">
          <Link
            href="/admin/partidas/crear"
            className="bg-brand-cream hover:bg-brand-cream-bright text-brand-surface-alt text-xs font-black uppercase tracking-wider px-4 py-2.5 rounded-lg inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Nueva Partida
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-brand-surface border border-brand-border rounded-xl p-5">
          <div className="text-xs font-bold uppercase text-brand-cream-muted">Torneos</div>
          <div className="text-3xl font-black text-brand-cream-bright mt-1">{counts.torneos}</div>
        </div>
        <div className="bg-brand-surface border border-brand-border rounded-xl p-5">
          <div className="text-xs font-bold uppercase text-brand-cream-muted">Equipos</div>
          <div className="text-3xl font-black text-brand-cream-bright mt-1">{counts.equipos}</div>
        </div>
        <div className="bg-brand-surface border border-brand-border rounded-xl p-5">
          <div className="text-xs font-bold uppercase text-brand-cream-muted">Jugadores</div>
          <div className="text-3xl font-black text-brand-cream-bright mt-1">{counts.jugadores}</div>
        </div>
        <div className="bg-brand-surface border border-brand-border rounded-xl p-5">
          <div className="text-xs font-bold uppercase text-brand-cream-muted">
            Partidas Pendientes
          </div>
          <div className="text-3xl font-black text-brand-cream-bright mt-1">
            {counts.partidasPendientes}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          href="/admin/torneos"
          className="bg-brand-surface border border-brand-border hover:border-brand-cream rounded-xl p-6 flex items-start gap-4 transition"
        >
          <Trophy className="w-8 h-8 text-brand-cream-bright shrink-0" />
          <div>
            <h2 className="text-lg font-black uppercase text-brand-cream-bright">
              Gestión de Torneos
            </h2>
            <p className="text-sm text-brand-cream-muted mt-1">
              Crear ediciones, activar torneo principal, inscribir los 32 equipos y generar
              llaves de Octavos Bo1 automáticamente.
            </p>
          </div>
        </Link>

        <Link
          href="/admin/partidas"
          className="bg-brand-surface border border-brand-border hover:border-brand-cream rounded-xl p-6 flex items-start gap-4 transition"
        >
          <Calendar className="w-8 h-8 text-brand-cream-bright shrink-0" />
          <div>
            <h2 className="text-lg font-black uppercase text-brand-cream-bright">
              Partidas y Resultados
            </h2>
            <p className="text-sm text-brand-cream-muted mt-1">
              Programar cruces, activar estado En Vivo, cargar planilla 5v5 manual y avanzar
              el bracket.
            </p>
          </div>
        </Link>

        <Link
          href="/admin/equipos"
          className="bg-brand-surface border border-brand-border hover:border-brand-cream rounded-xl p-6 flex items-start gap-4 transition"
        >
          <Shield className="w-8 h-8 text-brand-cream-bright shrink-0" />
          <div>
            <h2 className="text-lg font-black uppercase text-brand-cream-bright">
              Equipos y Rosters
            </h2>
            <p className="text-sm text-brand-cream-muted mt-1">
              Administrar escuadras, subir logos a Supabase Storage y fichar o liberar
              jugadores.
            </p>
          </div>
        </Link>

        <Link
          href="/admin/jugadores"
          className="bg-brand-surface border border-brand-border hover:border-brand-cream rounded-xl p-6 flex items-start gap-4 transition"
        >
          <UserCheck className="w-8 h-8 text-brand-cream-bright shrink-0" />
          <div>
            <h2 className="text-lg font-black uppercase text-brand-cream-bright">
              Jugadores y Staff
            </h2>
            <p className="text-sm text-brand-cream-muted mt-1">
              Alta y edición de titulares, suplentes, coaches y staff técnico.
            </p>
          </div>
        </Link>
      </div>

      <div className="bg-brand-surface border border-brand-border rounded-xl p-5 flex items-center justify-between text-sm">
        <div>
          <span className="font-bold text-brand-cream-bright">Integración Riot API: </span>
          <span className="text-brand-cream-muted">
            {riotReady
              ? 'Configurada (importación por Match ID disponible como opción)'
              : 'Opcional / No configurada (usando carga manual de partidas personalizadas)'}
          </span>
        </div>
      </div>
    </div>
  )
}
