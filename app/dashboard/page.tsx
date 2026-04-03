import { db } from "@/lib/db";
import { accounts as accountsTable, journalEntries as entriesTable } from "@/drizzle/schema";
import SummaryCard from "@/components/SummaryCard";
import AddTransactionModal from "@/components/AddTransactionModal";
import { Wallet, ArrowDownCircle, ArrowUpCircle, BarChart3, Clock } from "lucide-react";
import { eq, desc } from "drizzle-orm";
import { auth } from "@/auth";

export default async function Dashboard() {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) return null;

    // Fetch Accounts using Drizzle
    const accounts = await (db as any).select()
        .from(accountsTable)
        .where(eq(accountsTable.userId, userId));

    // Calculate Net Worth, Income, Expense
    const assets = accounts.filter((a: any) => a.type === 'asset').reduce((sum: number, a: any) => sum + Number(a.balance), 0);
    const liabilities = accounts.filter((a: any) => a.type === 'liability').reduce((sum: number, a: any) => sum + Number(a.balance), 0);
    const income = accounts.filter((a: any) => a.type === 'income').reduce((sum: number, a: any) => sum + Number(a.balance), 0);
    const expenses = accounts.filter((a: any) => a.type === 'expense').reduce((sum: number, a: any) => sum + Number(a.balance), 0);

    // Fetch Recent Transactions using Drizzle Relational Queries
    const recentEntries = await (db as any).query.journalEntries.findMany({
        where: eq(entriesTable.userId, userId),
        with: {
            journalLines: {
                with: {
                    account: true
                }
            }
        },
        orderBy: [desc(entriesTable.date)],
        limit: 10
    });

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                <header className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">LedgerFlow</h1>
                        <p className="text-zinc-500 dark:text-zinc-400">Your financial health at a glance.</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 overflow-hidden">
                            <div className="w-full h-full flex items-center justify-center font-bold text-zinc-500">JD</div>
                        </div>
                    </div>
                </header>

                <main className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <SummaryCard title="Net Worth" amount={`$${(assets - liabilities).toLocaleString()}`} icon={Wallet} />
                    <SummaryCard title="Assets" amount={`$${assets.toLocaleString()}`} icon={ArrowDownCircle} />
                    <SummaryCard title="Liabilities" amount={`$${liabilities.toLocaleString()}`} icon={ArrowUpCircle} trend="-$150 this week" trendType="down" />
                    <SummaryCard title="Expenses (MTD)" amount={`$${expenses.toLocaleString()}`} icon={BarChart3} />
                </main>

                <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold flex items-center gap-2">
                                <Clock className="w-5 h-5 text-blue-500" />
                                Recent Transactions
                            </h2>
                        </div>
                        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-zinc-200 dark:border-zinc-800 text-sm font-medium text-zinc-500 bg-zinc-50/50 dark:bg-zinc-800/50">
                                            <th className="px-6 py-4">Date</th>
                                            <th className="px-6 py-4">Description</th>
                                            <th className="px-6 py-4">Category</th>
                                            <th className="px-6 py-4 text-right">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                                        {recentEntries.map((entry: any) => {
                                            // Extract the main expense or income line for display
                                            const mainLine = entry.journalLines.find((link: any) =>
                                                ['expense', 'income'].includes(link.account.type)
                                            ) || entry.journalLines[0];
                                            const amount = Number(mainLine?.debit) || Number(mainLine?.credit);
                                            return (
                                                <tr key={entry.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                                                    <td className="px-6 py-4 text-sm tabular-nums">{entry.date}</td>
                                                    <td className="px-6 py-4 font-medium">{entry.description}</td>
                                                    <td className="px-6 py-4">
                                                        <span className="px-2 py-1 rounded-full text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                                                            {mainLine?.account.name}
                                                        </span>
                                                    </td>
                                                    <td className={`px-6 py-4 text-right font-bold ${mainLine?.account.type === 'expense' ? 'text-red-500' : 'text-green-500'}`}>
                                                        {mainLine?.account.type === 'expense' ? '-' : '+'}${amount.toLocaleString()}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                        {recentEntries.length === 0 && (
                                            <tr>
                                                <td colSpan={4} className="px-6 py-12 text-center text-zinc-500 italic">No transactions found. Add your first one below!</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <aside className="space-y-6">
                        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl p-6 text-white shadow-xl">
                            <h3 className="text-lg font-bold mb-2">Budget Status</h3>
                            <p className="text-blue-100 text-sm mb-6">You've spent 64% of your monthly budget.</p>
                            <div className="w-full bg-blue-900/40 rounded-full h-3 mb-2">
                                <div className="bg-white rounded-full h-3 transition-all" style={{ width: '64%' }}></div>
                            </div>
                            <div className="flex justify-between text-xs font-medium">
                                <span>$1,280 spent</span>
                                <span>$2,000 limit</span>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
                            <h3 className="font-bold mb-4">Quick Insights</h3>
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-red-500"></div>
                                    <p className="text-sm">Groceries up by 12% this month.</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                    <p className="text-sm">Savings goal is on track!</p>
                                </div>
                            </div>
                        </div>
                    </aside>
                </section>
            </div>

            <AddTransactionModal accounts={accounts} />
        </div>
    );
}
