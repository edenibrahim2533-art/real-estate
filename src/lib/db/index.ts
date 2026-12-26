import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres"
import { Pool } from "pg"
import * as schema from "./schema"

type Db = NodePgDatabase<typeof schema>

// Reuse the pool across dev hot reloads so we don't exhaust Neon connections.
const globalForDb = globalThis as typeof globalThis & {
  __ethioEstatePool?: Pool
  __ethioEstateDb?: Db
}

function createPool() {
  return new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 30_000,
  })
}

export const pool = globalForDb.__ethioEstatePool ?? (globalForDb.__ethioEstatePool = createPool())
export const db: Db = globalForDb.__ethioEstateDb ?? (globalForDb.__ethioEstateDb = drizzle(pool, { schema }))

export { schema }
