import { pgTable, uuid, text, numeric, timestamp, date, check, pgEnum, boolean } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";

export const accountTypeEnum = pgEnum('account_type', ['asset', 'liability', 'equity', 'income', 'expense']);

export const users = pgTable("users", {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name"),
    email: text("email").notNull().unique(),
    password: text("password").notNull(),
    createdAt: timestamp("created_at").defaultNow(),
});

export const accounts = pgTable("accounts", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id),
    name: text("name").notNull(),
    type: text("type", { enum: ['asset', 'liability', 'equity', 'income', 'expense'] }).notNull(),
    balance: numeric("balance", { precision: 12, scale: 2 }).default("0"),
    createdAt: timestamp("created_at").defaultNow(),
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

export const journalEntries = pgTable("journal_entries", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id),
    date: date("date").notNull(),
    description: text("description").notNull(),
    createdAt: timestamp("created_at").defaultNow(),
});

export const journalEntriesRelations = relations(journalEntries, ({ many }) => ({
    journalLines: many(journalLines),
}));

export const journalLines = pgTable("journal_lines", {
    id: uuid("id").primaryKey().defaultRandom(),
    journalEntryId: uuid("journal_entry_id")
        .notNull()
        .references(() => journalEntries.id, { onDelete: "cascade" }),
    accountId: uuid("account_id")
        .notNull()
        .references(() => accounts.id),
    debit: numeric("debit", { precision: 12, scale: 2 }).default("0"),
    credit: numeric("credit", { precision: 12, scale: 2 }).default("0"),
    isReconciled: boolean("is_reconciled").notNull().default(false),
}, (table) => {
    return [
        check("debit_credit_check", sql`${table.debit} >= 0 and ${table.credit} >= 0 and (${table.debit} = 0 or ${table.credit} = 0)`),
    ];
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
