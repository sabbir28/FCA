import { db } from "@/lib/db";
import { accounts as accountsTable } from "@/drizzle/schema";
import { eq } from "drizzle-orm";
import { Scale, CheckCircle2, AlertTriangle } from "lucide-react";
import { auth } from "@/auth";

export default async function TrialBalancePage() {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) return null;

    const accounts = await (db as any).select()
        .from(accountsTable)
        .where(eq(accountsTable.userId, userId));

    const trialBalance = accounts.map((acc: any) => {
        const balance = Number(acc.balance);
        const isDebitNormal = ['asset', 'expense'].includes(acc.type.toLowerCase());

        return {
            name: acc.name,
            type: acc.type,
            debit: isDebitNormal ? (balance >= 0 ? balance : 0) : (balance < 0 ? Math.abs(balance) : 0),
            credit: !isDebitNormal ? (balance >= 0 ? balance : 0) : (balance < 0 ? Math.abs(balance) : 0),
        };
    });

    const totalDebits = trialBalance.reduce((sum, item) => sum + item.debit, 0);
    const totalCredits = trialBalance.reduce((sum, item) => sum + item.credit, 0);
    const isBalanced = Math.abs(totalDebits - totalCredits) < 0.01;

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <header className="text-center space-y-2">
                <div className="inline-flex items-center justify-center p-3 bg-blue-100 dark:bg-blue-900/30 rounded-2xl mb-4">
                    <Scale className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
                <h1 className="text-4xl font-black tracking-tighter text-zinc-900 dark:text-white uppercase">Trial Balance</h1>
                <p className="text-zinc-500 dark:text-zinc-400 font-bold tracking-widest uppercase text-xs">As of {new Date().toLocaleDateString()}</p>
                <div className="h-1 w-24 bg-blue-600 mx-auto mt-4 rounded-full"></div>
            </header>

            <div className="bg-white dark:bg-zinc-950 border-2 border-zinc-200 dark:border-zinc-800 rounded-[2rem] overflow-hidden shadow-2xl">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-zinc-50 dark:bg-zinc-900/50 border-b-2 border-zinc-200 dark:border-zinc-800">
                            <th className="px-8 py-6 text-xs font-black text-zinc-400 uppercase tracking-widest">Account Name</th>
                            <th className="px-8 py-6 text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest text-right">Debit ($)</th>
                            <th className="px-8 py-6 text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest text-right">Credit ($)</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900">
                        {trialBalance.map((item, idx) => (
                            <tr key={idx} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/30 transition-colors group">
                                <td className="px-8 py-5">
                                    <p className="font-bold text-zinc-800 dark:text-zinc-200">{item.name}</p>
                                    <p className="text-[10px] text-zinc-400 uppercase font-black">{item.type}</p>
                                </td>
                                <td className="px-8 py-5 text-right font-mono font-bold text-zinc-700 dark:text-zinc-300">
                                    {item.debit > 0 ? item.debit.toLocaleString(undefined, { minimumFractionDigits: 2 }) : "-"}
                                </td>
                                <td className="px-8 py-5 text-right font-mono font-bold text-zinc-700 dark:text-zinc-300">
                                    {item.credit > 0 ? item.credit.toLocaleString(undefined, { minimumFractionDigits: 2 }) : "-"}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr className="bg-zinc-50 dark:bg-zinc-900/80 border-t-4 border-zinc-900 dark:border-white">
                            <td className="px-8 py-6 font-black text-zinc-900 dark:text-white uppercase tracking-widest">Grand Totals</td>
                            <td className="px-8 py-6 text-right font-mono font-black text-blue-600 dark:text-blue-400 text-lg">
                                ${totalDebits.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </td>
                            <td className="px-8 py-6 text-right font-mono font-black text-indigo-600 dark:text-indigo-400 text-lg">
                                ${totalCredits.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            <div className={cn(
                "p-6 rounded-3xl border-2 flex items-center gap-4 transition-all scale-100",
                isBalanced
                    ? "bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400"
                    : "bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400"
            )}>
                {isBalanced ? (
                    <>
                        <CheckCircle2 className="w-8 h-8 flex-shrink-0" />
                        <div>
                            <p className="font-black uppercase tracking-widest text-sm">Ledger Balanced</p>
                            <p className="text-xs font-medium opacity-80">The total of all debits matches the total of all credits. Your entries are mathematically consistent.</p>
                        </div>
                    </>
                ) : (
                    <>
                        <AlertTriangle className="w-8 h-8 flex-shrink-0" />
                        <div>
                            <p className="font-black uppercase tracking-widest text-sm">Ledger Out of Balance</p>
                            <p className="text-xs font-medium opacity-80">Warning: Total debits do not match total credits. Please review your journal entries for potential errors.</p>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(" ");
}
