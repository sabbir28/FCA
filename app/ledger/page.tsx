import { db } from "@/lib/db";
import { accounts as accountsTable } from "@/drizzle/schema";
import { eq, desc } from "drizzle-orm";
import { Book, ArrowUpRight, ArrowDownLeft, Filter } from "lucide-react";

import { auth } from "@/auth";

export default async function LedgerPage() {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) return null;

    // Fetch accounts with their journal lines and entries
    const accounts = await (db as any).query.accounts.findMany({
        where: eq(accountsTable.userId, userId),
        with: {
            journalLines: {
                with: {
                    journalEntry: true
                },
                orderBy: (journalLines: any) => [desc(journalLines.id)] // Simplified order
            }
        }
    });

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-3">
                        <Book className="w-10 h-10 text-blue-600" />
                        General Ledger
                    </h1>
                    <p className="text-zinc-500 dark:text-zinc-400 font-medium">Step 3: Posting to the Ledger • Categorized Transaction History</p>
                </div>
                <div className="flex items-center gap-2">
                    <button className="px-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
                        <Filter className="w-4 h-4" /> Filter
                    </button>
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-black hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20">
                        Export PDF
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 gap-8">
                {accounts.map((account: any) => (
                    <div key={account.id} className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                        <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-black text-zinc-900 dark:text-white uppercase tracking-tight">{account.name}</h2>
                                <span className="text-[10px] font-black px-2 py-0.5 bg-zinc-200 dark:bg-zinc-800 rounded-full text-zinc-600 dark:text-zinc-400 uppercase tracking-widest">{account.type}</span>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">Current Balance</p>
                                <p className={cn(
                                    "text-2xl font-black tabular-nums",
                                    Number(account.balance) < 0 ? "text-red-500" : "text-green-500"
                                )}>
                                    ${Number(account.balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </p>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-zinc-200 dark:border-zinc-800 text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                                        <th className="px-6 py-3">Date</th>
                                        <th className="px-6 py-3">Description</th>
                                        <th className="px-6 py-3 text-right">Debit (+)</th>
                                        <th className="px-6 py-3 text-right">Credit (-)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900">
                                    {account.journalLines.map((line: any) => (
                                        <tr key={line.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/50 transition-colors">
                                            <td className="px-6 py-4 tabular-nums text-zinc-500">{line.journalEntry.date}</td>
                                            <td className="px-6 py-4 font-bold text-zinc-800 dark:text-zinc-200">{line.journalEntry.description}</td>
                                            <td className="px-6 py-4 text-right">
                                                {Number(line.debit) > 0 && (
                                                    <span className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-bold tabular-nums">
                                                        <ArrowUpRight className="w-3 h-3" />
                                                        {Number(line.debit).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                {Number(line.credit) > 0 && (
                                                    <span className="inline-flex items-center gap-1.5 text-red-600 dark:text-red-400 font-bold tabular-nums">
                                                        <ArrowDownLeft className="w-3 h-3" />
                                                        {Number(line.credit).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {account.journalLines.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-8 text-center text-zinc-400 italic font-medium">No postings found for this account.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(" ");
}
