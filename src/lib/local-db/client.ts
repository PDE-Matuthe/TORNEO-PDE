import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { cookies } from 'next/headers'
import type { MvpRankingRow } from '@/types/database'
import {
  decodeLocalSession,
  encodeLocalSession,
  getLocalAdminCredentials,
  LOCAL_SESSION_COOKIE_NAME,
  type LocalSessionPayload,
} from './auth-constants'
import { readLocalDb, writeLocalDb } from './store'
import type { LocalDbSchema, LocalUserRow, TorneoEquipoRow } from './seed'

type TableName = Exclude<keyof LocalDbSchema, 'usuarios_locales'>
type RowRecord = Record<string, unknown>

interface QueryResult<T = unknown> {
  data: T | null
  error: { message: string } | null
  count?: number | null
}

type FilterFn = (row: RowRecord) => boolean

interface OrderSpec {
  column: string
  ascending: boolean
  nullsFirst?: boolean
}

function compareValues(a: unknown, b: unknown, ascending: boolean, nullsFirst?: boolean): number {
  const aNull = a === null || a === undefined
  const bNull = b === null || b === undefined
  if (aNull && bNull) return 0
  if (aNull) return nullsFirst === false ? 1 : nullsFirst === true ? -1 : ascending ? -1 : 1
  if (bNull) return nullsFirst === false ? -1 : nullsFirst === true ? 1 : ascending ? 1 : -1

  let cmp = 0
  if (typeof a === 'number' && typeof b === 'number') {
    cmp = a - b
  } else if (typeof a === 'boolean' && typeof b === 'boolean') {
    cmp = Number(a) - Number(b)
  } else {
    cmp = String(a).localeCompare(String(b))
  }

  return ascending ? cmp : -cmp
}

function pickFields(row: RowRecord, fields: string[]): RowRecord {
  const out: RowRecord = {}
  for (const field of fields) {
    if (field in row) out[field] = row[field]
  }
  return out
}

function projectRow(
  table: TableName,
  row: RowRecord,
  selectClause: string,
  db: LocalDbSchema
): RowRecord {
  const cleaned = selectClause.replace(/\s+/g, ' ').trim()
  if (!cleaned || cleaned === '*') {
    return { ...row }
  }

  if (table === 'torneos' && cleaned.includes('torneo_equipos(count)')) {
    const count = db.torneo_equipos.filter((te) => te.torneo_id === row.id).length
    return { ...row, torneo_equipos: [{ count }] }
  }

  if (table === 'torneo_equipos' && cleaned === 'equipos(*)') {
    const eq = db.equipos.find((e) => e.id === row.equipo_id) ?? null
    return { equipos: eq ? { ...eq } : null }
  }

  if (table === 'jugadores' && cleaned.includes('equipo:equipos')) {
    const eq = row.equipo_id ? db.equipos.find((e) => e.id === row.equipo_id) ?? null : null
    return {
      ...row,
      equipo: eq
        ? { id: eq.id, nombre: eq.nombre, siglas: eq.siglas, logo_url: eq.logo_url }
        : null,
    }
  }

  if (table === 'partidas' && cleaned.includes('equipo_azul:')) {
    const torneo = db.torneos.find((t) => t.id === row.torneo_id) ?? null
    const azul = row.equipo_azul_id
      ? db.equipos.find((e) => e.id === row.equipo_azul_id) ?? null
      : null
    const rojo = row.equipo_rojo_id
      ? db.equipos.find((e) => e.id === row.equipo_rojo_id) ?? null
      : null
    return {
      ...row,
      torneo: torneo ? { id: torneo.id, nombre: torneo.nombre } : null,
      equipo_azul: azul
        ? { id: azul.id, nombre: azul.nombre, siglas: azul.siglas, logo_url: azul.logo_url }
        : null,
      equipo_rojo: rojo
        ? { id: rojo.id, nombre: rojo.nombre, siglas: rojo.siglas, logo_url: rojo.logo_url }
        : null,
    }
  }

  if (table === 'estadisticas' && cleaned.includes('jugador:jugadores')) {
    const jug = db.jugadores.find((j) => j.id === row.jugador_id) ?? null
    return {
      ...row,
      jugador: jug
        ? { id: jug.id, nombre_invocador: jug.nombre_invocador, rol_juego: jug.rol_juego }
        : null,
    }
  }

  if (table === 'estadisticas' && cleaned.includes('partida:partidas')) {
    const part = db.partidas.find((p) => p.id === row.partida_id) ?? null
    return {
      ...row,
      partida: part ? { id: part.id, fecha_partida: part.fecha_partida } : null,
    }
  }

  if (table === 'inscripciones' && cleaned.includes('inscripcion_jugadores(')) {
    const relMatch = cleaned.match(/inscripcion_jugadores\(([^)]*)\)/)
    const relCols = relMatch ? relMatch[1].trim() : '*'
    const relRows = db.inscripcion_jugadores.filter((j) => j.inscripcion_id === row.id)
    const projectedRel =
      !relCols || relCols === '*'
        ? relRows.map((j) => ({ ...j }))
        : relRows.map((j) =>
            pickFields(
              j as unknown as RowRecord,
              relCols
                .split(',')
                .map((c) => c.trim())
                .filter(Boolean)
            )
          )

    const outerCols = cleaned
      .replace(/,?\s*inscripcion_jugadores\([^)]*\)\s*,?/g, ',')
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean)

    const base =
      outerCols.length === 0 || outerCols.includes('*')
        ? { ...row }
        : pickFields(row, outerCols)

    return {
      ...base,
      inscripcion_jugadores: projectedRel,
    }
  }

  // Lista plana de columnas separadas por coma
  if (!cleaned.includes('(') && !cleaned.includes(':')) {
    const cols = cleaned
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean)
    return pickFields(row, cols)
  }

  return { ...row }
}

function applyInsertDefaults(table: TableName, input: RowRecord): RowRecord {
  const nowIso = new Date().toISOString()

  switch (table) {
    case 'torneos':
      return {
        id: input.id ?? crypto.randomUUID(),
        nombre: input.nombre ?? '',
        descripcion: input.descripcion ?? null,
        fecha_inicio: input.fecha_inicio ?? null,
        fecha_fin: input.fecha_fin ?? null,
        estado: input.estado ?? 'PROXIMO',
        activo: Boolean(input.activo ?? false),
        precio_inscripcion: Number(input.precio_inscripcion ?? 0),
        inscripciones_abiertas:
          input.inscripciones_abiertas === undefined ? true : Boolean(input.inscripciones_abiertas),
        created_at: input.created_at ?? nowIso,
      }
    case 'equipos':
      return {
        id: input.id ?? crypto.randomUUID(),
        nombre: input.nombre ?? '',
        siglas: input.siglas ?? '',
        logo_url: input.logo_url ?? null,
        created_at: input.created_at ?? nowIso,
      }
    case 'torneo_equipos':
      return {
        torneo_id: input.torneo_id,
        equipo_id: input.equipo_id,
        fecha_inscripcion: input.fecha_inscripcion ?? nowIso,
      }
    case 'jugadores':
      return {
        id: input.id ?? crypto.randomUUID(),
        nombre_invocador: input.nombre_invocador ?? '',
        puuid: input.puuid ?? null,
        rol_juego: input.rol_juego ?? null,
        tipo_rol: input.tipo_rol ?? 'TITULAR',
        rango_actual: input.rango_actual ?? null,
        equipo_id: input.equipo_id ?? null,
        created_at: input.created_at ?? nowIso,
      }
    case 'partidas':
      return {
        id: input.id ?? crypto.randomUUID(),
        torneo_id: input.torneo_id,
        equipo_azul_id: input.equipo_azul_id ?? null,
        equipo_rojo_id: input.equipo_rojo_id ?? null,
        ganador_id: input.ganador_id ?? null,
        fecha_partida: input.fecha_partida ?? nowIso,
        fase_torneo: input.fase_torneo ?? 'Octavos',
        posicion_bracket: input.posicion_bracket ?? null,
        estado: input.estado ?? 'PROGRAMADO',
        vod_url: input.vod_url ?? null,
        riot_match_id: input.riot_match_id ?? null,
        duracion_segundos: Number(input.duracion_segundos ?? 0),
        created_at: input.created_at ?? nowIso,
      }
    case 'estadisticas':
      return {
        id: input.id ?? crypto.randomUUID(),
        partida_id: input.partida_id,
        jugador_id: input.jugador_id,
        equipo_id: input.equipo_id ?? null,
        rol: input.rol ?? 'FILL',
        champion_name: input.champion_name ?? 'Aatrox',
        kills: Number(input.kills ?? 0),
        deaths: Number(input.deaths ?? 0),
        assists: Number(input.assists ?? 0),
        cs_min: Number(input.cs_min ?? 0),
        dmg_min: Number(input.dmg_min ?? 0),
        win: Boolean(input.win ?? false),
        created_at: input.created_at ?? nowIso,
      }
    case 'predicciones':
      return {
        id: input.id ?? crypto.randomUUID(),
        torneo_id: input.torneo_id,
        partida_id: input.partida_id,
        usuario_key: input.usuario_key ?? '',
        nombre_usuario: input.nombre_usuario ?? 'Invocador',
        equipo_elegido_id: input.equipo_elegido_id,
        created_at: input.created_at ?? nowIso,
        updated_at: input.updated_at ?? nowIso,
      }
    case 'inscripciones':
      return {
        id: input.id ?? crypto.randomUUID(),
        torneo_id: input.torneo_id,
        capitan_user_id: input.capitan_user_id,
        nombre_equipo: input.nombre_equipo ?? '',
        siglas: input.siglas ?? '',
        logo_url: input.logo_url ?? null,
        pais_provincia: input.pais_provincia ?? null,
        capitan_nombre: input.capitan_nombre ?? null,
        contacto_discord: input.contacto_discord ?? null,
        contacto_adicional: input.contacto_adicional ?? null,
        metodo_pago: input.metodo_pago ?? 'MERCADO_PAGO',
        monto_pago:
          input.monto_pago === null || input.monto_pago === undefined
            ? null
            : Number(input.monto_pago),
        mp_preference_id: input.mp_preference_id ?? null,
        mp_payment_id: input.mp_payment_id ?? null,
        mp_init_point: input.mp_init_point ?? null,
        mp_qr_data: input.mp_qr_data ?? null,
        pagado_at: input.pagado_at ?? null,
        estado: input.estado ?? 'PENDIENTE',
        notas_admin: input.notas_admin ?? null,
        equipo_id: input.equipo_id ?? null,
        created_at: input.created_at ?? nowIso,
        updated_at: input.updated_at ?? nowIso,
      }
    case 'inscripcion_jugadores':
      return {
        id: input.id ?? crypto.randomUUID(),
        inscripcion_id: input.inscripcion_id,
        nombre_invocador: input.nombre_invocador ?? '',
        riot_id_normalizado: input.riot_id_normalizado ?? null,
        rol_juego: input.rol_juego ?? 'FILL',
        tipo_rol: input.tipo_rol ?? 'TITULAR',
        rango_actual: input.rango_actual ?? null,
        orden: Number(input.orden ?? 1),
      }
    case 'clips':
      return {
        id: input.id ?? crypto.randomUUID(),
        user_id: input.user_id ?? null,
        titulo: input.titulo ?? '',
        creador_handle: input.creador_handle ?? '',
        plataforma: input.plataforma ?? 'TikTok',
        categoria: input.categoria ?? 'Copa PDE',
        url: input.url ?? '',
        thumbnail_url: input.thumbnail_url ?? null,
        vistas_reportadas: Number(input.vistas_reportadas ?? 0),
        estado: input.estado ?? 'PENDIENTE',
        created_at: input.created_at ?? nowIso,
      }
  }
}

function validateUniqueConstraint(
  table: TableName,
  candidate: RowRecord,
  existingRows: RowRecord[],
  ignoreRow?: RowRecord
): string | null {
  if (table === 'equipos') {
    const dup = existingRows.find(
      (r) => r !== ignoreRow && String(r.nombre) === String(candidate.nombre)
    )
    if (dup) {
      return `duplicate key value violates unique constraint "equipos_nombre_key" (${candidate.nombre})`
    }
  }

  if (table === 'partidas' && candidate.posicion_bracket !== null && candidate.posicion_bracket !== undefined) {
    const dup = existingRows.find(
      (r) =>
        r !== ignoreRow &&
        r.torneo_id === candidate.torneo_id &&
        r.fase_torneo === candidate.fase_torneo &&
        r.posicion_bracket === candidate.posicion_bracket
    )
    if (dup) {
      return `duplicate key value violates unique constraint "uq_partida_bracket"`
    }
  }

  if (table === 'torneos' && candidate.activo === true) {
    const dup = existingRows.find((r) => r !== ignoreRow && r.activo === true)
    if (dup) {
      return `duplicate key value violates unique constraint "idx_torneos_unico_activo"`
    }
  }

  if (table === 'inscripciones') {
    const dup = existingRows.find(
      (r) =>
        r !== ignoreRow &&
        r.torneo_id === candidate.torneo_id &&
        r.capitan_user_id === candidate.capitan_user_id
    )
    if (dup) {
      return `duplicate key value violates unique constraint "uq_inscripcion_torneo_capitan"`
    }
  }

  return null
}

function cascadeDelete(table: TableName, deletedRows: RowRecord[], db: LocalDbSchema): void {
  const deletedIds = new Set(deletedRows.map((r) => String(r.id)))

  if (table === 'torneos') {
    const removedPartidaIds = new Set(
      db.partidas.filter((p) => deletedIds.has(p.torneo_id)).map((p) => p.id)
    )
    const removedInscIds = new Set(
      db.inscripciones.filter((i) => deletedIds.has(i.torneo_id)).map((i) => i.id)
    )
    db.torneo_equipos = db.torneo_equipos.filter((te) => !deletedIds.has(te.torneo_id))
    db.partidas = db.partidas.filter((p) => !deletedIds.has(p.torneo_id))
    db.estadisticas = db.estadisticas.filter((e) => !removedPartidaIds.has(e.partida_id))
    db.predicciones = db.predicciones.filter((pr) => !deletedIds.has(pr.torneo_id))
    db.inscripciones = db.inscripciones.filter((i) => !deletedIds.has(i.torneo_id))
    db.inscripcion_jugadores = db.inscripcion_jugadores.filter(
      (j) => !removedInscIds.has(j.inscripcion_id)
    )
  } else if (table === 'equipos') {
    db.torneo_equipos = db.torneo_equipos.filter((te) => !deletedIds.has(te.equipo_id))
    db.jugadores = db.jugadores.map((j) =>
      j.equipo_id && deletedIds.has(j.equipo_id) ? { ...j, equipo_id: null } : j
    )
    db.partidas = db.partidas.map((p) => ({
      ...p,
      equipo_azul_id:
        p.equipo_azul_id && deletedIds.has(p.equipo_azul_id) ? null : p.equipo_azul_id,
      equipo_rojo_id:
        p.equipo_rojo_id && deletedIds.has(p.equipo_rojo_id) ? null : p.equipo_rojo_id,
      ganador_id: p.ganador_id && deletedIds.has(p.ganador_id) ? null : p.ganador_id,
    }))
    db.estadisticas = db.estadisticas.map((e) =>
      e.equipo_id && deletedIds.has(e.equipo_id) ? { ...e, equipo_id: null } : e
    )
    db.predicciones = db.predicciones.filter((pr) => !deletedIds.has(pr.equipo_elegido_id))
    db.inscripciones = db.inscripciones.map((i) =>
      i.equipo_id && deletedIds.has(i.equipo_id) ? { ...i, equipo_id: null } : i
    )
  } else if (table === 'jugadores') {
    db.estadisticas = db.estadisticas.filter((e) => !deletedIds.has(e.jugador_id))
  } else if (table === 'partidas') {
    db.estadisticas = db.estadisticas.filter((e) => !deletedIds.has(e.partida_id))
    db.predicciones = db.predicciones.filter((pr) => !deletedIds.has(pr.partida_id))
  } else if (table === 'inscripciones') {
    db.inscripcion_jugadores = db.inscripcion_jugadores.filter(
      (j) => !deletedIds.has(j.inscripcion_id)
    )
  }
}

class LocalQueryBuilder implements PromiseLike<QueryResult<unknown>> {
  private op: 'select' | 'insert' | 'update' | 'upsert' | 'delete' = 'select'
  private selectClause = '*'
  private selectOpts: { count?: 'exact' | 'planned' | 'estimated'; head?: boolean } = {}
  private payload: unknown = null
  private upsertOpts: { onConflict?: string; ignoreDuplicates?: boolean } = {}
  private filters: FilterFn[] = []
  private orders: OrderSpec[] = []
  private limitCount: number | null = null
  private singleMode: 'none' | 'single' | 'maybeSingle' = 'none'

  constructor(private readonly table: TableName) {}

  select(
    columns = '*',
    options?: { count?: 'exact' | 'planned' | 'estimated'; head?: boolean }
  ): this {
    this.selectClause = columns
    if (options) this.selectOpts = options
    return this
  }

  insert(values: unknown): this {
    this.op = 'insert'
    this.payload = values
    return this
  }

  update(values: RowRecord): this {
    this.op = 'update'
    this.payload = values
    return this
  }

  upsert(
    values: unknown,
    options?: { onConflict?: string; ignoreDuplicates?: boolean }
  ): this {
    this.op = 'upsert'
    this.payload = values
    if (options) this.upsertOpts = options
    return this
  }

  delete(): this {
    this.op = 'delete'
    return this
  }

  eq(column: string, value: unknown): this {
    this.filters.push((row) => row[column] === value)
    return this
  }

  neq(column: string, value: unknown): this {
    this.filters.push((row) => row[column] !== value)
    return this
  }

  is(column: string, value: null | boolean): this {
    this.filters.push((row) => (value === null ? row[column] === null || row[column] === undefined : row[column] === value))
    return this
  }

  ilike(column: string, pattern: string): this {
    const escaped = pattern
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/%/g, '.*')
      .replace(/_/g, '.')
    const regex = new RegExp(`^${escaped}$`, 'i')
    this.filters.push((row) => regex.test(String(row[column] ?? '')))
    return this
  }

  order(column: string, options?: { ascending?: boolean; nullsFirst?: boolean }): this {
    this.orders.push({
      column,
      ascending: options?.ascending ?? true,
      nullsFirst: options?.nullsFirst,
    })
    return this
  }

  limit(count: number): this {
    this.limitCount = count
    return this
  }

  single(): this {
    this.singleMode = 'single'
    return this
  }

  maybeSingle(): this {
    this.singleMode = 'maybeSingle'
    return this
  }

  then<TResult1 = QueryResult<unknown>, TResult2 = never>(
    onfulfilled?: ((value: QueryResult<unknown>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected)
  }

  private async execute(): Promise<QueryResult<unknown>> {
    try {
      const db = readLocalDb()
      const tableRows = db[this.table] as unknown as RowRecord[]

      if (this.op === 'select') {
        let matched = tableRows.filter((r) => this.filters.every((fn) => fn(r)))

        if (this.orders.length > 0) {
          matched = [...matched].sort((a, b) => {
            for (const ord of this.orders) {
              const cmp = compareValues(a[ord.column], b[ord.column], ord.ascending, ord.nullsFirst)
              if (cmp !== 0) return cmp
            }
            return 0
          })
        }

        const totalCount = matched.length
        if (this.limitCount !== null) {
          matched = matched.slice(0, this.limitCount)
        }

        if (this.selectOpts.head) {
          return {
            data: null,
            error: null,
            count: this.selectOpts.count ? totalCount : null,
          }
        }

        const projected = matched.map((r) => projectRow(this.table, r, this.selectClause, db))
        return this.wrapSingleMode(projected, this.selectOpts.count ? totalCount : null)
      }

      if (this.op === 'insert') {
        const incoming = Array.isArray(this.payload) ? this.payload : [this.payload]
        const inserted: RowRecord[] = []

        for (const item of incoming) {
          const newRow = applyInsertDefaults(this.table, (item ?? {}) as RowRecord)
          const err = validateUniqueConstraint(this.table, newRow, [...tableRows, ...inserted])
          if (err) {
            return { data: null, error: { message: err } }
          }
          inserted.push(newRow)
        }

        tableRows.push(...inserted)
        writeLocalDb(db)

        const projected = inserted.map((r) => projectRow(this.table, r, this.selectClause, db))
        return this.wrapSingleMode(projected, null)
      }

      if (this.op === 'upsert') {
        const incoming = Array.isArray(this.payload) ? this.payload : [this.payload]
        const conflictCols = (this.upsertOpts.onConflict ?? 'id')
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean)
        const affected: RowRecord[] = []

        for (const item of incoming) {
          const rawItem = (item ?? {}) as RowRecord
          const existingIdx = tableRows.findIndex((r) =>
            conflictCols.every((col) => r[col] === rawItem[col])
          )

          if (existingIdx >= 0) {
            if (!this.upsertOpts.ignoreDuplicates) {
              const merged = { ...tableRows[existingIdx], ...rawItem }
              const err = validateUniqueConstraint(
                this.table,
                merged,
                tableRows,
                tableRows[existingIdx]
              )
              if (err) return { data: null, error: { message: err } }
              tableRows[existingIdx] = merged
              affected.push(merged)
            } else {
              affected.push(tableRows[existingIdx])
            }
          } else {
            const newRow = applyInsertDefaults(this.table, rawItem)
            const err = validateUniqueConstraint(this.table, newRow, tableRows)
            if (err) return { data: null, error: { message: err } }
            tableRows.push(newRow)
            affected.push(newRow)
          }
        }

        writeLocalDb(db)
        const projected = affected.map((r) => projectRow(this.table, r, this.selectClause, db))
        return this.wrapSingleMode(projected, null)
      }

      if (this.op === 'update') {
        const patch = (this.payload ?? {}) as RowRecord
        const updatedRows: RowRecord[] = []

        for (let i = 0; i < tableRows.length; i++) {
          if (this.filters.every((fn) => fn(tableRows[i]))) {
            const candidate = { ...tableRows[i], ...patch }
            const err = validateUniqueConstraint(this.table, candidate, tableRows, tableRows[i])
            if (err) {
              return { data: null, error: { message: err } }
            }
            tableRows[i] = candidate
            updatedRows.push(candidate)
          }
        }

        writeLocalDb(db)
        const projected = updatedRows.map((r) => projectRow(this.table, r, this.selectClause, db))
        return this.wrapSingleMode(projected, null)
      }

      if (this.op === 'delete') {
        const deleted: RowRecord[] = []
        const kept: RowRecord[] = []

        for (const row of tableRows) {
          if (this.filters.every((fn) => fn(row))) {
            deleted.push(row)
          } else {
            kept.push(row)
          }
        }

        ;(db[this.table] as unknown as RowRecord[]) = kept
        if (deleted.length > 0) {
          cascadeDelete(this.table, deleted, db)
        }
        writeLocalDb(db)

        const projected = deleted.map((r) => projectRow(this.table, r, this.selectClause, db))
        return this.wrapSingleMode(projected, null)
      }

      return { data: null, error: null }
    } catch (err) {
      return {
        data: null,
        error: { message: err instanceof Error ? err.message : 'Error en base de datos local' },
      }
    }
  }

  private wrapSingleMode(rows: RowRecord[], count: number | null): QueryResult<unknown> {
    if (this.singleMode === 'single') {
      if (rows.length !== 1) {
        return {
          data: null,
          error: {
            message:
              rows.length === 0
                ? 'JSON object requested, multiple (or no) rows returned'
                : 'Multiple rows returned for single()',
          },
        }
      }
      return { data: rows[0], error: null }
    }

    if (this.singleMode === 'maybeSingle') {
      if (rows.length > 1) {
        return { data: null, error: { message: 'Multiple rows returned for maybeSingle()' } }
      }
      return { data: rows[0] ?? null, error: null }
    }

    return { data: rows, error: null, ...(count !== null ? { count } : {}) }
  }
}

function normalizeMvpRole(rawRole: string | null | undefined): 'TOP' | 'JUNGLE' | 'MID' | 'ADC' | 'SUPPORT' | 'FILL' {
  const r = (rawRole || 'FILL').toUpperCase()
  if (r === 'JGL' || r === 'JUNGLE') return 'JUNGLE'
  if (r === 'MIDDLE' || r === 'MID') return 'MID'
  if (r === 'BOT' || r === 'ADC') return 'ADC'
  if (r === 'SUPP' || r === 'SUP' || r === 'SUPPORT') return 'SUPPORT'
  if (r === 'TOP') return 'TOP'
  return 'FILL'
}

const ROLE_WEIGHTS: Record<
  'TOP' | 'JUNGLE' | 'MID' | 'ADC' | 'SUPPORT' | 'FILL',
  { kp: number; dmg: number; kda: number; cs: number; win: number; csBench: number }
> = {
  TOP: { kp: 0.25, dmg: 0.25, kda: 0.2, cs: 0.15, win: 0.15, csBench: 8.0 },
  JUNGLE: { kp: 0.4, dmg: 0.15, kda: 0.2, cs: 0.1, win: 0.15, csBench: 6.5 },
  MID: { kp: 0.3, dmg: 0.3, kda: 0.2, cs: 0.1, win: 0.1, csBench: 8.5 },
  ADC: { kp: 0.25, dmg: 0.35, kda: 0.15, cs: 0.15, win: 0.1, csBench: 8.5 },
  SUPPORT: { kp: 0.45, dmg: 0.1, kda: 0.25, cs: 0.05, win: 0.15, csBench: 1.5 },
  FILL: { kp: 0.3, dmg: 0.25, kda: 0.2, cs: 0.1, win: 0.15, csBench: 7.0 },
}

const PHASE_MULTIPLIER: Record<string, number> = {
  Dieciseisavos: 0.95,
  Octavos: 1.0,
  Cuartos: 1.08,
  Semifinal: 1.15,
  Final: 1.25,
}

function computeMvpRanking(torneoId: string): MvpRankingRow[] {
  const db = readLocalDb()
  const faseByPartida = new Map<string, string>()
  for (const p of db.partidas) {
    if (p.torneo_id === torneoId) {
      faseByPartida.set(p.id, p.fase_torneo)
    }
  }

  // Totales de equipo por (partida_id, equipo_id) para KP% y DMG%
  const teamTotals = new Map<string, { kills: number; dmg: number }>()
  for (const stat of db.estadisticas) {
    if (!faseByPartida.has(stat.partida_id)) continue
    const key = `${stat.partida_id}:${stat.equipo_id ?? 'none'}`
    const cur = teamTotals.get(key) ?? { kills: 0, dmg: 0 }
    cur.kills += stat.kills
    cur.dmg += Number(stat.dmg_min)
    teamTotals.set(key, cur)
  }

  const statsPorJugador = new Map<
    string,
    {
      kills: number
      deaths: number
      assists: number
      scoreSum: number
      kpSum: number
      dmgRatioSum: number
      games: number
      equipoIds: string[]
    }
  >()

  for (const stat of db.estadisticas) {
    const fase = faseByPartida.get(stat.partida_id)
    if (!fase) continue

    const key = `${stat.partida_id}:${stat.equipo_id ?? 'none'}`
    const totals = teamTotals.get(key) ?? { kills: 1, dmg: 1 }
    const teamKills = Math.max(totals.kills, 1)
    const teamDmg = Math.max(totals.dmg, 1)

    const jugadorRef = db.jugadores.find((j) => j.id === stat.jugador_id)
    const role = normalizeMvpRole(stat.rol || jugadorRef?.rol_juego)
    const w = ROLE_WEIGHTS[role]

    const kp = Math.min((stat.kills + stat.assists) / teamKills, 1)
    const dmgRatio = Number(stat.dmg_min) / teamDmg
    const dmgEff = Math.min(dmgRatio / 0.4, 1)
    const kdaEff = Math.min((stat.kills + stat.assists) / Math.max(stat.deaths, 1), 6) / 6
    const csEff = Math.min(Number(stat.cs_min) / w.csBench, 1)
    const winVal = stat.win ? 1 : 0

    const baseScore =
      kp * w.kp + dmgEff * w.dmg + kdaEff * w.kda + csEff * w.cs + winVal * w.win
    const phaseMult = PHASE_MULTIPLIER[fase] ?? 1.0
    const matchScore = baseScore * phaseMult * 100

    const agg = statsPorJugador.get(stat.jugador_id) ?? {
      kills: 0,
      deaths: 0,
      assists: 0,
      scoreSum: 0,
      kpSum: 0,
      dmgRatioSum: 0,
      games: 0,
      equipoIds: [],
    }
    agg.kills += stat.kills
    agg.deaths += stat.deaths
    agg.assists += stat.assists
    agg.scoreSum += matchScore
    agg.kpSum += kp
    agg.dmgRatioSum += dmgRatio
    agg.games += 1
    if (stat.equipo_id) agg.equipoIds.push(stat.equipo_id)
    statsPorJugador.set(stat.jugador_id, agg)
  }

  const rows: MvpRankingRow[] = []

  for (const [jugadorId, agg] of statsPorJugador.entries()) {
    const jugador = db.jugadores.find((j) => j.id === jugadorId)
    if (!jugador) continue

    const refEquipoId = agg.equipoIds[agg.equipoIds.length - 1] ?? jugador.equipo_id
    const equipo = refEquipoId ? db.equipos.find((e) => e.id === refEquipoId) : undefined

    const kdaRatio = Number(
      ((agg.kills + agg.assists) / Math.max(agg.deaths, 1)).toFixed(2)
    )
    const mvpScore = Number(((agg.scoreSum + 50) / (agg.games + 1)).toFixed(2))
    const kpPct = Number(((agg.kpSum / agg.games) * 100).toFixed(1))
    const dmgSharePct = Number(((agg.dmgRatioSum / agg.games) * 100).toFixed(1))

    rows.push({
      id: jugador.id,
      nombre_invocador: jugador.nombre_invocador,
      rol_juego: jugador.rol_juego,
      equipo_nombre: equipo?.nombre ?? 'Agente Libre',
      equipo_logo: equipo?.logo_url ?? null,
      partidas_jugadas: agg.games,
      total_kills: agg.kills,
      total_deaths: agg.deaths,
      total_assists: agg.assists,
      kda_ratio: kdaRatio,
      mvp_score: mvpScore,
      kp_pct: kpPct,
      dmg_share_pct: dmgSharePct,
    })
  }

  return rows
    .sort((a, b) => b.mvp_score - a.mvp_score || b.kda_ratio - a.kda_ratio)
    .slice(0, 100)
}

export function createLocalDbServerClient() {
  return {
    from(table: TableName) {
      return new LocalQueryBuilder(table)
    },

    async rpc(fnName: string, args?: Record<string, unknown>) {
      if (fnName === 'activar_torneo') {
        const torneoId = String(args?.p_torneo_id ?? '')
        const db = readLocalDb()
        db.torneos = db.torneos.map((t) => ({ ...t, activo: t.id === torneoId }))
        writeLocalDb(db)
        return { data: null, error: null }
      }

      if (fnName === 'get_mvp_ranking') {
        const torneoId = String(args?.p_torneo_id ?? '')
        return { data: computeMvpRanking(torneoId), error: null }
      }

      return { data: null, error: { message: `RPC desconocida en modo local: ${fnName}` } }
    },

    auth: {
      async getUser() {
        const cookieStore = await cookies()
        const session = decodeLocalSession(cookieStore.get(LOCAL_SESSION_COOKIE_NAME)?.value)
        if (session) {
          return {
            data: {
              user: {
                id: session.id,
                email: session.email,
                user_metadata: {
                  nombre: session.nombre,
                  riot_id: session.riot_id ?? null,
                  avatar_url: session.avatar_url ?? null,
                  rol: session.rol,
                },
                app_metadata: {
                  rol: session.rol,
                },
              },
            },
            error: null,
          }
        }
        return { data: { user: null }, error: null }
      },

      async signInWithPassword({ email, password }: { email: string; password: string }) {
        const normalizedEmail = email.trim().toLowerCase()
        const creds = getLocalAdminCredentials()

        let sessionPayload: LocalSessionPayload | null = null

        if (normalizedEmail === creds.email.toLowerCase() && password === creds.password) {
          sessionPayload = {
            id: 'local-admin-user',
            email: creds.email,
            nombre: 'Administrador PDE',
            riot_id: null,
            rol: 'ADMIN',
          }
        } else {
          const db = readLocalDb()
          const found = db.usuarios_locales.find(
            (u) => u.email.trim().toLowerCase() === normalizedEmail && u.password === password
          )
          if (found) {
            sessionPayload = {
              id: found.id,
              email: found.email,
              nombre: found.nombre,
              riot_id: found.riot_id,
              rol: found.rol,
            }
          }
        }

        if (!sessionPayload) {
          return { data: { user: null, session: null }, error: { message: 'Invalid login credentials' } }
        }

        try {
          const cookieStore = await cookies()
          cookieStore.set(LOCAL_SESSION_COOKIE_NAME, encodeLocalSession(sessionPayload), {
            httpOnly: true,
            sameSite: 'lax',
            path: '/',
          })
        } catch {
          // Ignorar en contextos de solo lectura
        }

        const userObj = {
          id: sessionPayload.id,
          email: sessionPayload.email,
          user_metadata: {
            nombre: sessionPayload.nombre,
            riot_id: sessionPayload.riot_id ?? null,
            rol: sessionPayload.rol,
          },
          app_metadata: {
            rol: sessionPayload.rol,
          },
        }

        return {
          data: { user: userObj, session: { user: userObj } },
          error: null,
        }
      },

      async signUp({
        email,
        password,
        options,
      }: {
        email: string
        password: string
        options?: { data?: Record<string, unknown> }
      }) {
        const normalizedEmail = email.trim().toLowerCase()
        const creds = getLocalAdminCredentials()
        const db = readLocalDb()

        const alreadyExists =
          normalizedEmail === creds.email.toLowerCase() ||
          db.usuarios_locales.some((u) => u.email.trim().toLowerCase() === normalizedEmail)

        if (alreadyExists) {
          return {
            data: { user: null, session: null },
            error: { message: 'User already registered' },
          }
        }

        const nombreRaw = options?.data?.nombre
        const riotIdRaw = options?.data?.riot_id
        const nombre =
          typeof nombreRaw === 'string' && nombreRaw.trim()
            ? nombreRaw.trim()
            : normalizedEmail.split('@')[0]
        const riotId =
          typeof riotIdRaw === 'string' && riotIdRaw.trim() ? riotIdRaw.trim() : null

        const newUser: LocalUserRow = {
          id: crypto.randomUUID(),
          email: normalizedEmail,
          password,
          nombre,
          riot_id: riotId,
          rol: 'USER',
          created_at: new Date().toISOString(),
        }

        db.usuarios_locales.push(newUser)
        writeLocalDb(db)

        const sessionPayload: LocalSessionPayload = {
          id: newUser.id,
          email: newUser.email,
          nombre: newUser.nombre,
          riot_id: newUser.riot_id,
          rol: 'USER',
        }

        try {
          const cookieStore = await cookies()
          cookieStore.set(LOCAL_SESSION_COOKIE_NAME, encodeLocalSession(sessionPayload), {
            httpOnly: true,
            sameSite: 'lax',
            path: '/',
          })
        } catch {
          // Ignorar en contextos de solo lectura
        }

        const userObj = {
          id: newUser.id,
          email: newUser.email,
          user_metadata: {
            nombre: newUser.nombre,
            riot_id: newUser.riot_id,
            rol: 'USER',
          },
          app_metadata: {
            rol: 'USER',
          },
        }

        return {
          data: { user: userObj, session: { user: userObj } },
          error: null,
        }
      },

      async resetPasswordForEmail(_email: string) {
        void _email
        return { data: {}, error: null }
      },

      async updateUser({ data }: { data?: Record<string, unknown> }) {
        const cookieStore = await cookies()
        const session = decodeLocalSession(cookieStore.get(LOCAL_SESSION_COOKIE_NAME)?.value)
        if (!session) {
          return { data: { user: null }, error: { message: 'No hay sesión activa.' } }
        }

        const nextNombre =
          typeof data?.nombre === 'string' && data.nombre.trim()
            ? data.nombre.trim()
            : session.nombre
        const nextRiotId =
          data && 'riot_id' in data
            ? typeof data.riot_id === 'string' && data.riot_id.trim()
              ? data.riot_id.trim()
              : null
            : (session.riot_id ?? null)
        const nextAvatarUrl =
          data && 'avatar_url' in data
            ? typeof data.avatar_url === 'string' && data.avatar_url.trim()
              ? data.avatar_url.trim()
              : null
            : (session.avatar_url ?? null)

        const updatedSession: LocalSessionPayload = {
          ...session,
          nombre: nextNombre,
          riot_id: nextRiotId,
          avatar_url: nextAvatarUrl,
        }

        if (session.id !== 'local-admin-user') {
          const db = readLocalDb()
          db.usuarios_locales = db.usuarios_locales.map((u) =>
            u.id === session.id
              ? {
                  ...u,
                  nombre: nextNombre,
                  riot_id: nextRiotId,
                  avatar_url: nextAvatarUrl,
                }
              : u
          )
          writeLocalDb(db)
        }

        try {
          cookieStore.set(LOCAL_SESSION_COOKIE_NAME, encodeLocalSession(updatedSession), {
            httpOnly: true,
            sameSite: 'lax',
            path: '/',
          })
        } catch {
          // Ignorar en contextos de solo lectura
        }

        return {
          data: {
            user: {
              id: updatedSession.id,
              email: updatedSession.email,
              user_metadata: {
                nombre: updatedSession.nombre,
                riot_id: updatedSession.riot_id ?? null,
                avatar_url: updatedSession.avatar_url ?? null,
                rol: updatedSession.rol,
              },
              app_metadata: {
                rol: updatedSession.rol,
              },
            },
          },
          error: null,
        }
      },

      async signOut() {
        try {
          const cookieStore = await cookies()
          cookieStore.delete(LOCAL_SESSION_COOKIE_NAME)
        } catch {
          // Ignorar en contextos de solo lectura
        }
        return { error: null }
      },
    },

    storage: {
      from(bucket: string) {
        return {
          async upload(fileName: string, data: ArrayBuffer | Uint8Array | Buffer) {
            try {
              const targetPath = path.join(process.cwd(), 'public', 'uploads', bucket, fileName)
              fs.mkdirSync(path.dirname(targetPath), { recursive: true })
              const buffer =
                data instanceof ArrayBuffer ? Buffer.from(new Uint8Array(data)) : Buffer.from(data)
              fs.writeFileSync(targetPath, buffer)
              return { data: { path: fileName }, error: null }
            } catch (err) {
              return {
                data: null,
                error: {
                  message: err instanceof Error ? err.message : 'Error guardando archivo local',
                },
              }
            }
          },

          getPublicUrl(fileName: string) {
            return {
              data: { publicUrl: `/uploads/${bucket}/${fileName}` },
            }
          },
        }
      },
    },
  }
}

export type { TorneoEquipoRow }
