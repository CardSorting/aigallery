import { defineConfig } from "drizzle-kit";

const connectionString = process.env.DATABASE_URL || 
  `postgresql://${process.env.DB_USER || 'notabee'}:${process.env.DB_PASSWORD || ''}@${process.env.DB_HOST || '127.0.0.1'}:${process.env.DB_PORT || '5432'}/${process.env.DB_NAME || 'notsosuper68_'}`;

if (!connectionString) {
  throw new Error("DATABASE_URL or DB_* environment variables must be set");
}

export default defineConfig({
  out: "./migrations",
  schema: "./shared/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: connectionString,
  },
});
