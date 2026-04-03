"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleReconciliation } from "@/app/actions";
import {
    CheckCircle2,
    Circle,
    ChevronDown,
    Search,
    ArrowRightLeft,
    Calculator,
    AlertCircle,
    Check
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function ReconciliationClient({
    accounts,
    initialAccountId,
    initialLines,
    selectedAccount
}: {
    accounts: any[],
    initialAccountId?: string,
    initialLines: any[],
    selectedAccount: any
}) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [statementBalance, setStatementBalance] = useState<string>("0");
    const [isReconciling, setIsReconciling] = useState<Record<string, boolean>>({});

    const handleAccountChange = (id: string) => {
        router.push(`/reconciliation?accountId=${id}`);
    };

    const handleToggle = (lineId: string, currentStatus: boolean) => {
        setIsReconciling(prev => ({ ...prev, [lineId]: true }));
        startTransition(async () => {
            try {
                await toggleReconciliation(lineId, !currentStatus);
                router.refresh();
            } catch (err) {
                alert("Failed to update status");
            } finally {
                setIsReconciling(prev => ({ ...prev, [lineId]: false }));
            }
        });
    };

    // Calculations
    const clearedLines = initialLines.filter(l => l.isReconciled);
    const unclearedLines = initialLines.filter(l => !l.isReconciled);

    const totalClearedDebit = clearedLines.reduce((sum, l) => sum + Number(l.debit), 0);
    const totalClearedCredit = clearedLines.reduce((sum, l) => sum + Number(l.credit), 0);

    // Net cleared amount depends on account type
    const isDebitNormal = ['asset', 'expense'].includes(selectedAccount?.type?.toLowerCase());
    const clearedNet = isDebitNormal
        ? (totalClearedDebit - totalClearedCredit)
        : (totalClearedCredit - totalClearedDebit);

    const bookBalance = Number(selectedAccount?.balance || 0);
    const difference = Number(statementBalance) - clearedNet;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Account Selection & Calculator */}
            <div className="space-y-6">
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
                    <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-4">Select Account</label>
                    <div className="relative">
                        <select
                            value={initialAccountId || ""}
                            onChange={(e) => handleAccountChange(e.target.value)}
                            className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl px-4 py-4 text-sm font-bold appearance-none outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Choose Bank/Cash Account</option>
                            {accounts.filter(a => ['asset', 'liability'].includes(a.type.toLowerCase())).map(acc => (
                                <option key={acc.id} value={acc.id}>{acc.name} (${Number(acc.balance).toLocaleString()})</option>
                            ))}
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
                    </div>
                </div>

                {selectedAccount && (
                    <div className="bg-zinc-900 dark:bg-white rounded-3xl p-8 shadow-2xl text-white dark:text-zinc-900 space-y-6 animate-in slide-in-from-left-4 duration-500">
                        <div className="flex items-center gap-3 border-b border-zinc-800 dark:border-zinc-100 pb-4">
                            <Calculator className="w-6 h-6 text-blue-400 dark:text-blue-600" />
                            <h2 className="text-sm font-black uppercase tracking-widest">Reconciliation Summary</h2>
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase">Statement Balance</span>
                                <input
                                    type="number"
                                    value={statementBalance}
                                    onChange={(e) => setStatementBalance(e.target.value)}
                                    className="bg-transparent text-right font-mono font-black border-b border-zinc-700 dark:border-zinc-300 outline-none w-24 text-lg"
                                />
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase">Book Balance</span>
                                <span className="font-mono font-black">${bookBalance.toLocaleString()}</span>
                            </div>
                            <div className="pt-4 border-t border-zinc-800 dark:border-zinc-100">
                                <div className="flex justify-between items-center mb-1">
                                    <span className="text-[10px] font-black uppercase tracking-tighter text-blue-400 dark:text-blue-600">Difference (Out of Balance)</span>
                                    <span className={cn(
                                        "text-2xl font-black tabular-nums",
                                        Math.abs(difference) < 0.01 ? "text-green-400" : "text-red-400 dark:text-red-600"
                                    )}>
                                        ${difference.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </span>
                                </div>
                                {Math.abs(difference) < 0.01 ? (
                                    <p className="text-[9px] font-bold text-green-400 flex items-center gap-1 uppercase tracking-tight">
                                        <Check className="w-3 h-3" /> Balanced and Ready
                                    </p>
                                ) : (
                                    <p className="text-[9px] font-bold text-red-400 dark:text-red-600 flex items-center gap-1 uppercase tracking-tight">
                                        <AlertCircle className="w-3 h-3" /> Needs Attention
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Right Column: Transaction List */}
            <div className="lg:col-span-2 space-y-4">
                {!initialAccountId ? (
                    <div className="h-96 bg-zinc-50 dark:bg-zinc-900/10 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[3rem] flex flex-col items-center justify-center text-center p-12">
                        <div className="p-4 bg-zinc-100 dark:bg-zinc-800 rounded-2xl mb-4">
                            <ArrowRightLeft className="w-10 h-10 text-zinc-300" />
                        </div>
                        <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">No Account Selected</h3>
                        <p className="text-zinc-500 max-w-xs mt-2 text-sm italic">Choose a cash or bank account from the menu to start reconciling your statements.</p>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-[2.5rem] overflow-hidden shadow-sm">
                        <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 flex items-center justify-between">
                            <h2 className="text-sm font-black uppercase tracking-widest text-zinc-500">Transaction Checklist</h2>
                            <span className="text-[10px] font-black px-2 py-1 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full">
                                {clearedLines.length} / {initialLines.length} CLEARED
                            </span>
                        </div>

                        <div className="divide-y divide-zinc-100 dark:divide-zinc-900">
                            {initialLines.map((line) => (
                                <div
                                    key={line.id}
                                    className={cn(
                                        "flex items-center gap-6 px-8 py-5 transition-all group",
                                        line.isReconciled ? "bg-green-50/20 dark:bg-green-900/5 opacity-60" : "hover:bg-zinc-50 dark:hover:bg-zinc-900/30"
                                    )}
                                >
                                    <button
                                        disabled={isReconciling[line.id] || isPending}
                                        onClick={() => handleToggle(line.id, line.isReconciled)}
                                        className={cn(
                                            "w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all transform hover:scale-110",
                                            line.isReconciled
                                                ? "bg-green-500 border-green-500 text-white"
                                                : "border-zinc-300 dark:border-zinc-700 text-transparent"
                                        )}
                                    >
                                        <CheckCircle2 className="w-5 h-5" />
                                    </button>

                                    <div className="flex-1">
                                        <p className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-tighter">{line.journalEntry.description}</p>
                                        <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">{line.journalEntry.date}</p>
                                    </div>

                                    <div className="text-right font-mono font-black text-sm">
                                        {Number(line.debit) > 0 ? (
                                            <span className="text-blue-600 dark:text-blue-400">+${Number(line.debit).toLocaleString()}</span>
                                        ) : (
                                            <span className="text-red-500">-${Number(line.credit).toLocaleString()}</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                            {initialLines.length === 0 && (
                                <div className="p-12 text-center">
                                    <p className="text-zinc-400 italic font-medium">No transactions found for this account.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
