import { readdir, readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";

const cache = globalThis as unknown as {
  dbPool?: pg.Pool;
  dbReady?: Promise<void>;
  dbLocal?: Promise<PGlite>;
};

async function migrationFiles(): Promise<string[]> {
  return (await readdir("migrations").catch(() => []))
    .filter((f: string) => f.endsWith(".sql"))
    .sort();
}

async function ensurePostgresMigrations(pool: pg.Pool) {
  await pool.query(
    "create table if not exists schema_migrations (name text primary key)",
  );
  const done = new Set(
    (
      await pool.query<{ name: string }>("select name from schema_migrations")
    ).rows.map((r) => r.name),
  );
  for (const fileName of (await migrationFiles()).filter((f) => !done.has(f))) {
    const migration = await readFile(`migrations/${fileName}`, "utf8");
    const client = await pool.connect();
    try {
      await client.query("begin");
      await client.query(migration);
      await client.query("insert into schema_migrations (name) values ($1)", [
        fileName,
      ]);
      await client.query("commit");
    } catch (error) {
      await client.query("rollback");
      throw error;
    } finally {
      client.release();
    }
  }
}

async function getPool(): Promise<pg.Pool> {
  cache.dbPool ??= new pg.Pool({ connectionString: databaseUrl, max: 5 });
  cache.dbReady ??= ensurePostgresMigrations(cache.dbPool).catch(
    (error: unknown) => {
      cache.dbReady = undefined;
      throw error;
    },
  );
  await cache.dbReady;
  return cache.dbPool;
}

export async function sql<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  if (databaseUrl !== "") {
    const pool = await getPool();
    return (await pool.query(text, params)).rows as T[];
  }

  cache.dbLocal ??= startLocal().catch((error: unknown) => {
    cache.dbLocal = undefined;
    throw error;
  });

  return (await (await cache.dbLocal).query<T>(text, params)).rows;
}

export async function sqlOne<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T | null> {
  const rows = await sql<T>(text, params);
  return rows[0] ?? null;
}

async function startLocal(): Promise<PGlite> {
  // Persist locally even under `next start` so smoke/manual tests keep data.
  // On Fly/Postgres, DATABASE_URL is set and this path is unused.
  const db = new PGlite(
    process.env.PGLITE_MEMORY === "1" ? undefined : ".pglite",
  );
  try {
    await db.exec(
      "create table if not exists schema_migrations (name text primary key)",
    );
    const done = new Set(
      (
        await db.query<{ name: string }>("select name from schema_migrations")
      ).rows.map((r) => r.name),
    );
    for (const fileName of (await migrationFiles()).filter(
      (f) => !done.has(f),
    )) {
      const migration = await readFile(`migrations/${fileName}`, "utf8");
      await db.transaction(async (tx) => {
        await tx.exec(migration);
        await tx.query("insert into schema_migrations (name) values ($1)", [
          fileName,
        ]);
      });
    }
    return db;
  } catch (error) {
    await db.close().catch(() => undefined);
    throw error;
  }
}
