import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { relations, sql } from "drizzle-orm";

export const users = sqliteTable("users", {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    name: text("name"),
    email: text("email").notNull().unique(),
    password: text("password").notNull(),
    createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
});

export const accounts = sqliteTable("accounts", {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id").notNull().references(() => users.id),
    name: text("name").notNull(),
    type: text("type").notNull(), // 'asset', 'liability', 'equity', 'income', 'expense'
    balance: text("balance").default("0"),
    createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
});

export const usersRelations = relations(users, ({ many }) => ({
    accounts: many(accounts),
    journalEntries: many(journalEntries),
}));

export const accountsRelations = relations(accounts, ({ one, many }) => ({
    user: one(users, {
        fields: [accounts.userId],
        references: [users.id],
    }),
    journalLines: many(journalLines),
}));

export const journalEntries = sqliteTable("journal_entries", {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id").notNull().references(() => users.id),
    date: text("date").notNull(),
    description: text("description").notNull(),
    createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
});

export const journalEntriesRelations = relations(journalEntries, ({ many }) => ({
    journalLines: many(journalLines),
}));

export const journalLines = sqliteTable("journal_lines", {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    journalEntryId: text("journal_entry_id")
        .notNull()
        .references(() => journalEntries.id, { onDelete: "cascade" }),
    accountId: text("account_id")
        .notNull()
        .references(() => accounts.id),
    debit: text("debit").default("0"),
    credit: text("credit").default("0"),
    isReconciled: integer("is_reconciled", { mode: 'boolean' }).notNull().default(false),
});

export const journalLinesRelations = relations(journalLines, ({ one }) => ({
    journalEntry: one(journalEntries, {
        fields: [journalLines.journalEntryId],
        references: [journalEntries.id],
    }),
    account: one(accounts, {
        fields: [journalLines.accountId],
        references: [accounts.id],
    }),
}));
