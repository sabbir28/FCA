import { drizzle as drizzlePg } from "drizzle-orm/postgres-js";
import { drizzle as drizzleSqlite } from "drizzle-orm/better-sqlite3";
import postgres from "postgres";
import Database from "better-sqlite3";
import * as pgSchema from "../drizzle/schema";
import * as sqliteSchema from "../drizzle/schema.sqlite";

const useSqlite = process.env.USE_SQLITE === "true";

export const db = useSqlite
    ? drizzleSqlite(new Database(process.env.DATABASE_URL || "local.db"), { schema: sqliteSchema })
    : drizzlePg(postgres(process.env.DATABASE_URL!), { schema: pgSchema });

export const schema = useSqlite ? sqliteSchema : pgSchema;

export type Db = typeof db;
