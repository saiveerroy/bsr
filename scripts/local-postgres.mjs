/**
 * Local PostgreSQL development server powered by PGlite + Postgres wire-protocol socket.
 * Enables running Prisma PostgreSQL migrations, seeding, and full app workflows locally
 * on any developer machine without installing PostgreSQL or Docker.
 *
 * In production, point DATABASE_URL to your managed PostgreSQL server (RDS, Neon, Supabase, etc.).
 */
import path from "node:path";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const PORT = Number(process.env.LOCAL_PG_PORT || 5432);
const HOST = process.env.LOCAL_PG_HOST || "127.0.0.1";
const DATA_DIR = path.resolve(process.cwd(), ".pgdata");

async function main() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new PGlite(DATA_DIR);
  await db.waitReady;

  const server = new PGLiteSocketServer({
    db,
    port: PORT,
    host: HOST,
  });

  await server.start();
  console.log(
    `[BSR Local PostgreSQL] Listening on postgresql://postgres:postgres@${HOST}:${PORT}/postgres?schema=public&sslmode=disable&connection_limit=1&pgbouncer=true`
  );
  console.log(`[BSR Local PostgreSQL] Data directory: ${DATA_DIR}`);

  const shutdown = async () => {
    console.log("\n[BSR Local PostgreSQL] Shutting down cleanly...");
    await server.stop();
    await db.close();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  console.error("[BSR Local PostgreSQL] Failed to start:", err);
  process.exit(1);
});
