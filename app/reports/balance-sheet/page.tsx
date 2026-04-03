import { db } from "@/lib/db";
import { accounts as accountsTable } from "@/drizzle/schema";
import { eq } from "drizzle-orm";
import { PieChart, TrendingUp, TrendingDown, Landmark } from "lucide-react";
import { auth } from "@/auth";

export default async function BalanceSheetPage() {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) return null;

    const accounts = await (db as any).select()
        .from(accountsTable)
        .where(eq(accountsTable.userId, userId));

    const assets = accounts.filter((a: any) => a.type === 'asset');
    const liabilities = accounts.filter((a: any) => a.type === 'liability');
    const equity = accounts.filter((a: any) => a.type === 'equity');
    const revenue = accounts.filter((a: any) => ['income', 'revenue'].includes(a.type.toLowerCase()));
    const expenses = accounts.filter((a: any) => a.type === 'expense');

    const totalAssets = assets.reduce((sum: number, a: any) => sum + Number(a.balance), 0);
    const totalLiabilities = liabilities.reduce((sum: number, a: any) => sum + Number(a.balance), 0);
    const totalEquityBase = equity.reduce((sum: number, a: any) => sum + Number(a.balance), 0);

    // Net Income for the period
    const totalRevenue = revenue.reduce((sum: number, a: any) => sum + Number(a.balance), 0);
    const totalExpenses = expenses.reduce((sum: number, a: any) => sum + Number(a.balance), 0);
    const netIncome = totalRevenue - totalExpenses;

    const totalEquity = totalEquityBase + netIncome;

    return (
        <div className="p-8 max-w-6xl mx-auto space-y-12 animate-in fade-in zoom-in duration-500">
            <header className="flex items-end gap-6 border-b-4 border-zinc-900 dark:border-white pb-6">
                <div className="p-4 bg-zinc-900 dark:bg-white rounded-3xl">
                    <PieChart className="w-10 h-10 text-white dark:text-zinc-900" />
                </div>
                <div className="flex-1">
                    <h1 className="text-5xl font-black tracking-tighter text-zinc-900 dark:text-white uppercase leading-none">Balance Sheet</h1>
                    <p className="text-zinc-500 dark:text-zinc-400 font-bold tracking-widest uppercase text-sm mt-2 flex items-center gap-2">
                        <Landmark className="w-4 h-4" /> Financial Position Snapshot • {new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                    </p>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                {/* Left Side: Assets */}
                <div className="space-y-8">
                    <section>
                        <h2 className="text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-6 border-b-2 border-blue-100 dark:border-blue-900/30 pb-2">Assets (Direct Value)</h2>
                        <div className="space-y-4">
                            {assets.map((acc: any) => (
                                <div key={acc.id} className="flex justify-between items-center group">
                                    <span className="text-sm font-bold text-zinc-700 dark:text-zinc-300 group-hover:translate-x-1 transition-transform">{acc.name}</span>
                                    <span className="font-mono font-bold text-zinc-900 dark:text-white">${Number(acc.balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                            ))}
                            {assets.length === 0 && <p className="text-xs text-zinc-400 italic">No assets recorded.</p>}
                        </div>
                    </section>
                </div>

                {/* Right Side: Liabilities & Equity */}
                <div className="space-y-12">
                    <section>
                        <h2 className="text-xs font-black text-red-600 dark:text-red-400 uppercase tracking-widest mb-6 border-b-2 border-red-100 dark:border-red-900/30 pb-2">Liabilities (Debt)</h2>
                        <div className="space-y-4">
                            {liabilities.map((acc: any) => (
                                <div key={acc.id} className="flex justify-between items-center group">
                                    <span className="text-sm font-bold text-zinc-700 dark:text-zinc-300 group-hover:translate-x-1 transition-transform">{acc.name}</span>
                                    <span className="font-mono font-bold text-zinc-900 dark:text-white">${Number(acc.balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                            ))}
                            {liabilities.length === 0 && <p className="text-xs text-zinc-400 italic">No liabilities recorded.</p>}
                        </div>
                    </section>

                    <section>
                        <h2 className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-6 border-b-2 border-indigo-100 dark:border-indigo-900/30 pb-2">Owner's Equity</h2>
                        <div className="space-y-4">
                            {equity.map((acc: any) => (
                                <div key={acc.id} className="flex justify-between items-center group">
                                    <span className="text-sm font-bold text-zinc-700 dark:text-zinc-300 group-hover:translate-x-1 transition-transform">{acc.name}</span>
                                    <span className="font-mono font-bold text-zinc-900 dark:text-white">${Number(acc.balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                            ))}
                            <div className="flex justify-between items-center p-3 bg-indigo-50 dark:bg-indigo-900/10 rounded-xl border border-indigo-100 dark:border-indigo-900/30">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-black text-indigo-700 dark:text-indigo-400 uppercase tracking-tighter">Current Period Net Income</span>
                                    {netIncome >= 0 ? <TrendingUp className="w-4 h-4 text-green-500" /> : <TrendingDown className="w-4 h-4 text-red-500" />}
                                </div>
                                <span className={cn(
                                    "font-mono font-bold",
                                    netIncome >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                                )}>
                                    ${netIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </span>
                            </div>
                        </div>
                    </section>
                </div>
            </div>

            {/* Final Totals Footer */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-12 bg-zinc-900 dark:bg-white p-8 rounded-[3rem] shadow-2xl relative overflow-hidden">
                {/* Visual Accent */}
                <div className="absolute top-0 left-1/2 -ml-[1px] w-px h-full bg-zinc-800 dark:bg-zinc-200 hidden md:block"></div>

                <div className="flex justify-between items-center relative z-10">
                    <span className="text-lg font-black text-white dark:text-zinc-900 uppercase tracking-widest">Total Assets</span>
                    <span className="text-3xl font-black text-blue-400 dark:text-blue-600 tabular-nums">${totalAssets.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>

                <div className="flex justify-between items-center relative z-10">
                    <span className="text-lg font-black text-white dark:text-zinc-900 uppercase tracking-widest">Liabilities & Equity</span>
                    <span className="text-3xl font-black text-indigo-400 dark:text-indigo-600 tabular-nums">${(totalLiabilities + totalEquity).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
            </div>

            <p className="text-center text-[10px] text-zinc-400 font-bold uppercase tracking-widest pb-12">
                Fundamental Accounting Equation: Assets = Liabilities + Equity
            </p>
        </div>
    );
}

function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(" ");
}
