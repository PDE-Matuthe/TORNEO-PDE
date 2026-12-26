'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Save, Search, Trash2, UploadCloud, X } from 'lucide-react'
import type { EstadisticaConJugador, Jugador, PartidaConEquipos } from '@/types/database'
import {
  guardarStatsManualAction,
  importarStatsRiotAction,
  type PlayerStatInput,
} from '@/actions/partidas'
import { DEFAULT_DDRAGON_VERSION, getChampionIconUrl } from '@/lib/ddragon'

interface ChampionSummary {
  id: string
  name: string
}

interface RowState {
  key: string
  equipo_id: string
  jugador_id: string
  nombre_nuevo: string
  rol: string
  champion: string
  kills: number
  deaths: number
  assists: number
  cs: number
  dmg: number
}

const DEFAULT_ROLES = ['TOP', 'JUNGLE', 'MID', 'ADC', 'SUPPORT']

function buildInitialRows(
  sideEquipoId: string | null,
  roster: Jugador[],
  existingStats: EstadisticaConJugador[]
): RowState[] {
  if (!sideEquipoId) return []

  const sideStats = existingStats.filter((s) => s.equipo_id === sideEquipoId)
  if (sideStats.length > 0) {
    return sideStats.map((s, idx) => ({
      key: `${sideEquipoId}-${idx}-${s.id}`,
      equipo_id: sideEquipoId,
      jugador_id: s.jugador_id,
      nombre_nuevo: s.jugador?.nombre_invocador ?? '',
      rol: s.rol || DEFAULT_ROLES[idx] || 'TOP',
      champion: s.champion_name || 'Aatrox',
      kills: s.kills,
      deaths: s.deaths,
      assists: s.assists,
      cs: Number(s.cs_min),
      dmg: Number(s.dmg_min),
    }))
  }

  return Array.from({ length: 5 }, (_, idx) => {
    const player = roster[idx]
    return {
      key: `${sideEquipoId}-init-${idx}`,
      equipo_id: sideEquipoId,
      jugador_id: player ? player.id : '',
      nombre_nuevo: '',
      rol: DEFAULT_ROLES[idx] || 'TOP',
      champion: 'Aatrox',
      kills: 0,
      deaths: 0,
      assists: 0,
      cs: 0,
      dmg: 0,
    }
  })
}

export function PlanillaPartidaEditor({
  partida,
  jugadoresAzul,
  jugadoresRojo,
  stats,
  riotConfigured,
}: {
  partida: PartidaConEquipos
  jugadoresAzul: Jugador[]
  jugadoresRojo: Jugador[]
  stats: EstadisticaConJugador[]
  riotConfigured: boolean
}) {
  const router = useRouter()

  const [duracionMinutos, setDuracionMinutos] = useState<number>(
    partida.duracion_segundos > 0 ? Math.round(partida.duracion_segundos / 60) : 30
  )
  const [ganadorId, setGanadorId] = useState<string>(partida.ganador_id || '')

  const [azulRows, setAzulRows] = useState<RowState[]>(() =>
    buildInitialRows(partida.equipo_azul_id, jugadoresAzul, stats)
  )
  const [rojoRows, setRojoRows] = useState<RowState[]>(() =>
    buildInitialRows(partida.equipo_rojo_id, jugadoresRojo, stats)
  )

  const [ddVersion, setDdVersion] = useState(DEFAULT_DDRAGON_VERSION)
  const [champions, setChampions] = useState<ChampionSummary[]>([])
  const [modalTarget, setModalTarget] = useState<{
    side: 'azul' | 'rojo'
    rowKey: string
  } | null>(null)
  const [champSearch, setChampSearch] = useState('')

  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  )

  const [riotMatchId, setRiotMatchId] = useState(partida.riot_match_id || '')
  const [importingRiot, setImportingRiot] = useState(false)

  useEffect(() => {
    let active = true
    async function loadChampions() {
      try {
        const verRes = await fetch('https://ddragon.leagueoflegends.com/api/versions.json')
        const versions = (await verRes.json()) as string[]
        const latest = versions[0] || DEFAULT_DDRAGON_VERSION
        if (!active) return
        setDdVersion(latest)

        const dataRes = await fetch(
          `https://ddragon.leagueoflegends.com/cdn/${latest}/data/es_ES/champion.json`
        )
        const dataJson = (await dataRes.json()) as {
          data: Record<string, { id: string; name: string }>
        }
        if (!active) return
        const list = Object.values(dataJson.data)
          .map((c) => ({ id: c.id, name: c.name }))
          .sort((a, b) => a.name.localeCompare(b.name))
        setChampions(list)
      } catch {
        // Fallback silencioso si falla Data Dragon
      }
    }
    loadChampions()
    return () => {
      active = false
    }
  }, [])

  function updateRow(
    side: 'azul' | 'rojo',
    rowKey: string,
    patch: Partial<RowState>
  ) {
    const setter = side === 'azul' ? setAzulRows : setRojoRows
    setter((prev) => prev.map((r) => (r.key === rowKey ? { ...r, ...patch } : r)))
  }

  function addRow(side: 'azul' | 'rojo') {
    const equipoId =
      side === 'azul' ? partida.equipo_azul_id : partida.equipo_rojo_id
    if (!equipoId) return

    const setter = side === 'azul' ? setAzulRows : setRojoRows
    setter((prev) => [
      ...prev,
      {
        key: `${equipoId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        equipo_id: equipoId,
        jugador_id: 'NEW',
        nombre_nuevo: '',
        rol: 'TOP',
        champion: 'Aatrox',
        kills: 0,
        deaths: 0,
        assists: 0,
        cs: 0,
        dmg: 0,
      },
    ])
  }

  function removeRow(side: 'azul' | 'rojo', rowKey: string) {
    const setter = side === 'azul' ? setAzulRows : setRojoRows
    setter((prev) => prev.filter((r) => r.key !== rowKey))
  }

  async function handleSave() {
    if (!ganadorId) {
      setFeedback({ type: 'err', text: 'Debes seleccionar un equipo ganador.' })
      return
    }

    setSaving(true)
    setFeedback(null)

    const allRows: PlayerStatInput[] = [...azulRows, ...rojoRows]
      .filter((r) => r.jugador_id !== '' || r.nombre_nuevo.trim() !== '')
      .map((r) => ({
        equipo_id: r.equipo_id,
        jugador_id: r.jugador_id || 'NEW',
        nombre_nuevo: r.nombre_nuevo || null,
        rol: r.rol,
        champion: r.champion,
        kills: r.kills,
        deaths: r.deaths,
        assists: r.assists,
        cs: r.cs,
        dmg: r.dmg,
      }))

    const result = await guardarStatsManualAction({
      partidaId: partida.id,
      duracionMinutos,
      ganadorId,
      jugadores: allRows,
    })

    setSaving(false)

    if (result.success) {
      setFeedback({
        type: 'ok',
        text: 'Planilla guardada y avance de bracket procesado correctamente.',
      })
      router.refresh()
    } else {
      setFeedback({ type: 'err', text: result.error || 'Error guardando planilla.' })
    }
  }

  async function handleImportRiot() {
    if (!riotMatchId.trim()) return
    setImportingRiot(true)
    setFeedback(null)
    const res = await importarStatsRiotAction(partida.id, riotMatchId.trim())
    setImportingRiot(false)
    if (res.success) {
      setFeedback({ type: 'ok', text: res.message || 'Importado correctamente.' })
      router.refresh()
    } else {
      setFeedback({ type: 'err', text: res.error || 'Error importando desde Riot.' })
    }
  }

  const filteredChamps = champions.filter((c) =>
    c.name.toLowerCase().includes(champSearch.toLowerCase())
  )

  const renderSidePanel = (
    side: 'azul' | 'rojo',
    teamName: string,
    teamLogo: string | null,
    rows: RowState[],
    roster: Jugador[]
  ) => (
    <div
      className={`bg-[#110809]/85 backdrop-blur-2xl clip-slash border p-4 shadow-[0_20px_50px_rgba(0,0,0,0.6)] flex flex-col ${
        side === 'azul' ? 'border-sky-400/35' : 'border-rose-400/35'
      }`}
    >
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={teamLogo || '/images/default-team.svg'}
            alt={teamName}
            className="w-8 h-8 object-contain"
          />
          <h2
            className={`text-lg font-black uppercase truncate ${
              side === 'azul' ? 'text-sky-300' : 'text-brand-cream-bright'
            }`}
          >
            {teamName}
          </h2>
          {side === 'rojo' && (
            <span className="px-2 py-0.5 rounded bg-brand-red text-brand-cream-bright text-[10px] font-black uppercase">
              Rojo
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => addRow(side)}
          className="text-[11px] font-mono bg-black/55 hover:bg-white/10 text-brand-cream px-2.5 py-1.5 rounded inline-flex items-center gap-1 font-bold uppercase border border-white/15"
        >
          <Plus className="w-3.5 h-3.5" /> Jugador
        </button>
      </div>

      <div className="space-y-2.5">
        {rows.map((row) => {
          const isNew = row.jugador_id === 'NEW' || row.jugador_id === ''
          const inRoster = roster.some((p) => p.id === row.jugador_id)
          return (
            <div
              key={row.key}
              className="flex flex-col sm:flex-row gap-2 bg-black/45 p-2.5 rounded-lg border border-white/10 items-center"
            >
              <select
                value={row.rol}
                onChange={(e) => updateRow(side, row.key, { rol: e.target.value })}
                className="w-full sm:w-16 bg-black/65 border border-white/15 rounded text-xs font-mono text-brand-cream py-1.5 px-1 font-bold text-center"
              >
                <option value="TOP">TOP</option>
                <option value="JUNGLE">JGL</option>
                <option value="MID">MID</option>
                <option value="ADC">ADC</option>
                <option value="SUPPORT">SUP</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  setChampSearch('')
                  setModalTarget({ side, rowKey: row.key })
                }}
                className="w-11 h-11 relative group shrink-0 rounded border border-white/15 overflow-hidden hover:border-brand-cream"
                title="Elegir campeón"
              >
                <img
                  src={getChampionIconUrl(row.champion, ddVersion)}
                  alt={row.champion}
                  className="w-full h-full object-cover"
                />
              </button>

              <div className="flex-1 w-full min-w-[130px] space-y-1">
                <select
                  value={row.jugador_id}
                  onChange={(e) =>
                    updateRow(side, row.key, { jugador_id: e.target.value })
                  }
                  className="w-full bg-black/65 border border-white/15 rounded px-2 py-1 text-xs text-brand-cream"
                >
                  <option value="">Seleccionar jugador...</option>
                  <option value="NEW">+ Nuevo Suplente</option>
                  {roster.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre_invocador}
                    </option>
                  ))}
                  {!isNew && !inRoster && (
                    <option value={row.jugador_id}>
                      {row.nombre_nuevo || 'Jugador histórico'}
                    </option>
                  )}
                </select>
                {isNew && (
                  <input
                    type="text"
                    value={row.nombre_nuevo}
                    onChange={(e) =>
                      updateRow(side, row.key, { nombre_nuevo: e.target.value })
                    }
                    placeholder="Nombre Invocador#TAG"
                    className="w-full bg-black/65 border border-white/15 rounded px-2 py-1 text-xs text-brand-cream"
                  />
                )}
              </div>

              <div className="grid grid-cols-5 gap-1 w-full sm:w-auto">
                <div>
                  <div className="text-[9px] text-center font-mono text-brand-cream-muted">K</div>
                  <input
                    type="number"
                    value={row.kills}
                    onChange={(e) =>
                      updateRow(side, row.key, { kills: Number(e.target.value) })
                    }
                    className="w-full sm:w-10 bg-black/65 border border-white/15 rounded text-center text-emerald-300 font-bold text-xs py-1"
                  />
                </div>
                <div>
                  <div className="text-[9px] text-center font-mono text-brand-cream-muted">D</div>
                  <input
                    type="number"
                    value={row.deaths}
                    onChange={(e) =>
                      updateRow(side, row.key, { deaths: Number(e.target.value) })
                    }
                    className="w-full sm:w-10 bg-black/65 border border-white/15 rounded text-center text-rose-300 font-bold text-xs py-1"
                  />
                </div>
                <div>
                  <div className="text-[9px] text-center font-mono text-brand-cream-muted">A</div>
                  <input
                    type="number"
                    value={row.assists}
                    onChange={(e) =>
                      updateRow(side, row.key, { assists: Number(e.target.value) })
                    }
                    className="w-full sm:w-10 bg-black/65 border border-white/15 rounded text-center text-amber-200 font-bold text-xs py-1"
                  />
                </div>
                <div>
                  <div className="text-[9px] text-center font-mono text-brand-cream-muted">CS/m</div>
                  <input
                    type="number"
                    step="0.1"
                    value={row.cs}
                    onChange={(e) =>
                      updateRow(side, row.key, { cs: Number(e.target.value) })
                    }
                    className="w-full sm:w-12 bg-black/65 border border-white/15 rounded text-center text-brand-cream text-xs py-1"
                  />
                </div>
                <div>
                  <div className="text-[9px] text-center font-mono text-brand-cream-muted">DMG/m</div>
                  <input
                    type="number"
                    step="1"
                    value={row.dmg}
                    onChange={(e) =>
                      updateRow(side, row.key, { dmg: Number(e.target.value) })
                    }
                    className="w-full sm:w-12 bg-black/65 border border-white/15 rounded text-center text-brand-cream text-xs py-1"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => removeRow(side, row.key)}
                className="text-brand-cream-muted hover:text-brand-cream-bright p-1"
                title="Quitar fila"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`p-4 rounded-xl border text-sm font-bold ${
            feedback.type === 'ok'
              ? 'bg-emerald-950/70 border-emerald-700 text-emerald-200'
              : 'bg-brand-surface-alt border-brand-cream text-brand-cream-bright'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {(!partida.equipo_azul_id || !partida.equipo_rojo_id) && (
        <div className="p-4 rounded-lg border border-amber-400/40 bg-amber-950/40 text-amber-100 text-xs font-mono">
          Esta partida todavía tiene al menos un equipo sin definir. Asígnalos en &quot;Editar
          Partida&quot; antes de cargar resultados.
        </div>
      )}

      <div className="bg-[#110809]/85 backdrop-blur-2xl clip-slash border border-brand-cream/20 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-brand-cream-muted text-[10px] font-mono font-bold mb-2 uppercase tracking-[0.2em]">
              Duración (Minutos)
            </label>
            <input
              type="number"
              value={duracionMinutos}
              onChange={(e) => setDuracionMinutos(Number(e.target.value))}
              className="w-full bg-black/55 border border-white/15 rounded p-3 text-brand-cream focus:outline-none focus:border-brand-cream"
            />
          </div>

          <div>
            <label className="block text-brand-cream-muted text-[10px] font-mono font-bold mb-2 uppercase tracking-[0.2em]">
              Equipo Ganador
            </label>
            <select
              value={ganadorId}
              onChange={(e) => setGanadorId(e.target.value)}
              className="w-full bg-black/55 border border-white/15 rounded p-3 text-brand-cream font-bold focus:outline-none focus:border-brand-cream"
            >
              <option value="">-- Seleccionar Ganador --</option>
              {partida.equipo_azul && (
                <option value={partida.equipo_azul.id}>
                  Azul: {partida.equipo_azul.nombre}
                </option>
              )}
              {partida.equipo_rojo && (
                <option value={partida.equipo_rojo.id}>
                  Rojo: {partida.equipo_rojo.nombre}
                </option>
              )}
            </select>
          </div>
        </div>
      </div>

      {riotConfigured && (
        <div className="bg-[#110809]/85 backdrop-blur-2xl clip-slash-sm border border-white/15 p-4 flex flex-col sm:flex-row gap-3 items-end">
          <div className="flex-1 w-full">
            <label className="block text-brand-cream-muted text-[10px] font-mono font-bold uppercase tracking-[0.2em] mb-1.5">
              Importación opcional por Riot Match ID
            </label>
            <input
              type="text"
              value={riotMatchId}
              onChange={(e) => setRiotMatchId(e.target.value)}
              placeholder="Ej: LA2_1234567890"
              className="w-full bg-black/55 border border-white/15 rounded px-3 py-2 text-sm text-brand-cream"
            />
          </div>
          <button
            type="button"
            disabled={importingRiot}
            onClick={handleImportRiot}
            className="bg-black/55 hover:bg-white/10 text-brand-cream font-mono font-bold uppercase px-4 py-2 rounded border border-white/15 text-xs inline-flex items-center gap-2 disabled:opacity-50"
          >
            <UploadCloud className="w-4 h-4" />
            {importingRiot ? 'Importando...' : 'Importar de Riot'}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {renderSidePanel(
          'azul',
          partida.equipo_azul?.nombre || 'Equipo Azul',
          partida.equipo_azul?.logo_url || null,
          azulRows,
          jugadoresAzul
        )}
        {renderSidePanel(
          'rojo',
          partida.equipo_rojo?.nombre || 'Equipo Rojo',
          partida.equipo_rojo?.logo_url || null,
          rojoRows,
          jugadoresRojo
        )}
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="button"
          disabled={saving || !partida.equipo_azul_id || !partida.equipo_rojo_id}
          onClick={handleSave}
          className="bg-brand-cream hover:bg-brand-cream-bright disabled:opacity-50 text-brand-surface-alt font-black uppercase tracking-[0.16em] text-xs sm:text-sm py-3.5 px-8 clip-slash-sm inline-flex items-center gap-2 shadow-[0_0_24px_rgba(245,240,235,0.22)]"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Guardando...' : 'Guardar Resultados y Avanzar Bracket'}
        </button>
      </div>

      {modalTarget && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#110809] w-full max-w-4xl h-[80vh] clip-slash flex flex-col border border-brand-cream/25 shadow-2xl">
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-black/55 gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-brand-cream-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  autoFocus
                  value={champSearch}
                  onChange={(e) => setChampSearch(e.target.value)}
                  placeholder="Buscar campeón..."
                  className="w-full bg-black/65 border border-white/15 rounded pl-9 pr-3 py-2 text-sm text-brand-cream focus:outline-none focus:border-brand-cream"
                />
              </div>
              <button
                type="button"
                onClick={() => setModalTarget(null)}
                className="text-brand-cream-muted hover:text-brand-cream-bright p-1"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
              {filteredChamps.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  onClick={() => {
                    updateRow(modalTarget.side, modalTarget.rowKey, {
                      champion: c.id,
                    })
                    setModalTarget(null)
                  }}
                  className="flex flex-col items-center group"
                >
                  <img
                    src={getChampionIconUrl(c.id, ddVersion)}
                    alt={c.name}
                    loading="lazy"
                    className="w-12 h-12 rounded border border-brand-border group-hover:border-brand-cream group-hover:scale-105 transition"
                  />
                  <span className="text-[11px] text-brand-cream-muted mt-1 truncate w-full text-center group-hover:text-brand-cream-bright">
                    {c.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
