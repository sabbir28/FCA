import { db } from "@/lib/db";
import { accounts as accountsTable } from "@/drizzle/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import AccountsClient from "@/components/AccountsClient";

export default async function AccountsPage() {
    const session = await auth();
    if (!session?.user?.id) return null; // Handled by middleware but for safety

    const userId = session.user.id;

    // Fetch all accounts for the user
    const accounts = await (db as any).select()
        .from(accountsTable)
        .where(eq(accountsTable.userId, userId));

    return (
        <div className="p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-4xl font-black tracking-tight text-zinc-900 dark:text-white uppercase">Chart of Accounts</h1>
                    <p className="text-zinc-500 dark:text-zinc-400 font-medium">Structure and manage your financial categories.</p>
                </div>
            </header>

            <AccountsClient initialAccounts={accounts} />
        </div>
    );
}
