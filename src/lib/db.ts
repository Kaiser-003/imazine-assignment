import { Pool } from "pg";

const globalForDb = globalThis as unknown as {
  pgPool?: Pool;
};

export const pool =
  globalForDb.pgPool ??
  new Pool({
    host: process.env.DB_HOST || "db",
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME || "imazine_db",
    user: process.env.DB_USER || "imazine_user",
    password: process.env.DB_PASSWORD || "password_manik",
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.pgPool = pool;
}
