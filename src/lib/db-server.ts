import { createServerFn } from '@tanstack/react-start'
import fs from 'node:fs'
import path from 'node:path'

const DB_DIR = 'D:/Dev/BetterMe/db/sqlite'
const DB_FILE = path.join(DB_DIR, 'betterme.db')

export const loadDbFile = createServerFn({ method: 'GET' }).handler(async () => {
  try {
    if (!fs.existsSync(DB_FILE)) return null
    const buf = fs.readFileSync(DB_FILE)
    return Array.from(new Uint8Array(buf))
  } catch {
    return null
  }
})

export const saveDbFile = createServerFn({ method: 'POST' })
  .validator((d: unknown) => d as number[])
  .handler(async ({ data }) => {
    try {
      if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true })
      fs.writeFileSync(DB_FILE, Buffer.from(new Uint8Array(data)))
      return true
    } catch {
      return false
    }
  })
