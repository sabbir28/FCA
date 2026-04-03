import { defineConfig } from "drizzle-kit";

const useSqlite = process.env.USE_SQLITE === "true";

export default defineConfig({
    schema: useSqlite ? "./drizzle/schema.sqlite.ts" : "./drizzle/schema.ts",
    out: "./drizzle/migrations",
    dialect: useSqlite ? "sqlite" : "postgresql",
    dbCredentials: {
        url: useSqlite ? (process.env.DATABASE_URL || "local.db") : process.env.DATABASE_URL!,
    },
});
