import { db } from "@/lib/db";
import { auth } from "@/auth";
import { accounts as accountsTable, journalLines as linesTable } from "@/drizzle/schema";
import { eq, and } from "drizzle-orm";
import ReconciliationClient from "@/components/ReconciliationClient";

export default async function ReconciliationPage({ searchParams }: { searchParams: Promise<{ accountId?: string }> }) {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) return null;

    const { accountId: selectedAccountId } = await searchParams;

    // Fetch all accounts for selection (filtered to assets/liabilities usually)
    const accounts = await (db as any).select()
        .from(accountsTable)
        .where(eq(accountsTable.userId, userId));

    let unclearedLines: any[] = [];
    let selectedAccount = null;

    if (selectedAccountId) {
        selectedAccount = accounts.find((a: any) => a.id === selectedAccountId);

        // Fetch uncleared lines for the selected account
        unclearedLines = await (db as any).query.journalLines.findMany({
            where: eq(linesTable.accountId, selectedAccountId),
            with: {
                journalEntry: true
            },
            orderBy: (lines: any) => [lines.id]
        });
    }

    return (
        <div className="p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
            <header>
                <h1 className="text-4xl font-black tracking-tight text-zinc-900 dark:text-white uppercase transition-all">Bank Reconciliation</h1>
                <p className="text-zinc-500 dark:text-zinc-400 font-medium">Synchronize your books with external bank statements.</p>
            </header>

            <ReconciliationClient
                accounts={accounts}
                initialAccountId={selectedAccountId}
                initialLines={unclearedLines}
                selectedAccount={selectedAccount}
            />
        </div>
    );
}
