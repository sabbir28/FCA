"use server";

import { db, schema } from "@/lib/db";
import { eq, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { validateBalance, calculateBalanceChange } from "@/lib/accounting";
import { auth } from "@/auth";

const { accounts, journalEntries, journalLines, users } = schema;

export async function createTransaction(data: {
    description: string;
    date: string;
    lines: { accountId: string; debit: number; credit: number }[];
}) {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) throw new Error("Unauthorized");

    if (!validateBalance(data.lines)) {
        throw new Error("Transaction does not balance: Total Debits must equal Total Credits.");
    }

    const useSqlite = process.env.USE_SQLITE === "true";

    try {
        if (useSqlite) {
            // Synchronous transaction for better-sqlite3
            (db as any).transaction((tx: any) => {
                const entry = tx.insert(journalEntries).values({
                    userId: userId,
                    description: data.description,
                    date: data.date,
                }).returning().get();

                if (!entry) throw new Error("Failed to create journal entry");

                const linesToInsert = data.lines.map((line) => ({
                    journalEntryId: entry.id,
                    accountId: line.accountId,
                    debit: line.debit.toString(),
                    credit: line.credit.toString(),
                }));
                tx.insert(journalLines).values(linesToInsert).run();

                for (const line of data.lines) {
                    const account = tx.select().from(accounts).where(eq(accounts.id, line.accountId)).get();
                    if (account) {
                        const change = calculateBalanceChange(account.type as any, line.debit, line.credit);
                        const newBalance = (Number(account.balance) + change).toString();
                        tx.update(accounts).set({ balance: newBalance }).where(eq(accounts.id, line.accountId)).run();
                    }
                }
            });
        } else {
            // Asynchronous transaction for PostgresJS
            await (db as any).transaction(async (tx: any) => {
                const [entry] = await tx.insert(journalEntries).values({
                    userId: userId,
                    description: data.description,
                    date: data.date,
                }).returning();

                if (!entry) throw new Error("Failed to create journal entry");

                const linesToInsert = data.lines.map((line) => ({
                    journalEntryId: entry.id,
                    accountId: line.accountId,
                    debit: line.debit.toString(),
                    credit: line.credit.toString(),
                }));
                await tx.insert(journalLines).values(linesToInsert);

                for (const line of data.lines) {
                    const [account] = await tx.select().from(accounts).where(eq(accounts.id, line.accountId)).limit(1);
                    if (account) {
                        const change = calculateBalanceChange(account.type as any, line.debit, line.credit);
                        const newBalance = (Number(account.balance) + change).toString();
                        await tx.update(accounts).set({ balance: newBalance }).where(eq(accounts.id, line.accountId));
                    }
                }
            });
        }

        revalidatePath("/dashboard");
        revalidatePath("/ledger");
    } catch (error) {
        console.error("Transaction failed:", error);
        throw error;
    }
}

export async function createAccount(data: {
    name: string;
    type: string;
}) {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) throw new Error("Unauthorized");

    const useSqlite = process.env.USE_SQLITE === "true";
    try {
        let account;
        if (useSqlite) {
            account = (db as any).insert(accounts).values({
                userId: userId,
                name: data.name,
                type: data.type,
                balance: "0",
            }).returning().get();
        } else {
            [account] = await (db as any).insert(accounts).values({
                userId: userId,
                name: data.name,
                type: data.type,
                balance: "0",
            }).returning();
        }

        if (!account) throw new Error("Failed to create account");

        revalidatePath("/dashboard");
        revalidatePath("/accounts");
        return account;
    } catch (error) {
        console.error("Account creation failed:", error);
        throw error;
    }
}

export async function toggleReconciliation(lineId: string, isReconciled: boolean) {
    const useSqlite = process.env.USE_SQLITE === "true";

    try {
        if (useSqlite) {
            (db as any).update(journalLines)
                .set({ isReconciled })
                .where(eq(journalLines.id, lineId))
                .run();
        } else {
            await (db as any).update(journalLines)
                .set({ isReconciled })
                .where(eq(journalLines.id, lineId));
        }

        revalidatePath("/reconciliation");
        revalidatePath("/ledger");
    } catch (error) {
        console.error("Reconciliation toggle failed:", error);
        throw error;
    }
}

export async function registerUser(data: any) {
    const useSqlite = process.env.USE_SQLITE === "true";
    const hashedPassword = await bcrypt.hash(data.password, 10);

    try {
        if (useSqlite) {
            (db as any).insert(users).values({
                name: data.name,
                email: data.email,
                password: hashedPassword,
            }).run();
        } else {
            await (db as any).insert(users).values({
                name: data.name,
                email: data.email,
                password: hashedPassword,
            });
        }
        return { success: true };
    } catch (error) {
        console.error("Registration failed:", error);
        throw new Error("User already exists or registration failed");
    }
}

export async function updateAccount(id: string, name: string) {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");

    const useSqlite = process.env.USE_SQLITE === "true";

    try {
        if (useSqlite) {
            (db as any).update(accounts)
                .set({ name })
                .where(eq(accounts.id, id))
                .run();
        } else {
            await (db as any).update(accounts)
                .set({ name })
                .where(eq(accounts.id, id));
        }

        revalidatePath("/accounts");
        revalidatePath("/dashboard");
    } catch (error) {
        console.error("Account update failed:", error);
        throw error;
    }
}
