import { randomUUID } from "node:crypto";
import pg from "pg";

export function createRunStore(connectionString) {
  if (!connectionString) throw new Error("DATABASE_URL is required.");
  const pool = new pg.Pool({ connectionString, connectionTimeoutMillis: 5000 });

  pool.on("error", (error) => {
    console.error("Idle PostgreSQL connection failed:", error.code ?? error.name);
  });

  return {
    async saveRun({ source, status, message }) {
      const runId = randomUUID();
      await pool.query(
        "INSERT INTO debug_runs (id, source, status, message) VALUES ($1, $2, $3, $4)",
        [runId, source, status, message],
      );
      return runId;
    },

    async getRun(runId) {
      const { rows } = await pool.query(
        'SELECT id AS "runId", source, status, message, created_at AS "createdAt" FROM debug_runs WHERE id = $1',
        [runId],
      );
      return rows[0] ?? null;
    },
  };
}
