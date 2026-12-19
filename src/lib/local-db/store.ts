import fs from 'node:fs'
import path from 'node:path'
import { createSeedData, type LocalDbSchema } from './seed'

const DB_PATH = path.join(process.cwd(), 'data', 'local-db.json')

export function readLocalDb(): LocalDbSchema {
  if (!fs.existsSync(DB_PATH)) {
    const seeded = createSeedData()
    writeLocalDb(seeded)
    return seeded
  }

  const raw = fs.readFileSync(DB_PATH, 'utf-8')
  const parsed = JSON.parse(raw) as Partial<LocalDbSchema>

  return {
    torneos: parsed.torneos ?? [],
    equipos: parsed.equipos ?? [],
    torneo_equipos: parsed.torneo_equipos ?? [],
    jugadores: parsed.jugadores ?? [],
    partidas: parsed.partidas ?? [],
    estadisticas: parsed.estadisticas ?? [],
    predicciones: parsed.predicciones ?? [],
    usuarios_locales: parsed.usuarios_locales ?? [],
  }
}

export function writeLocalDb(db: LocalDbSchema): void {
  const dir = path.dirname(DB_PATH)
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8')
}
