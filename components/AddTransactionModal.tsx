"use client";

import { useState, useMemo } from "react";
import { Plus, X, FileText, CheckCircle2, AlertCircle, Info, Lightbulb, UserPlus } from "lucide-react";
import { createTransaction, createAccount } from "@/app/actions";

const SCENARIOS = [
    {
        id: "expense_cash",
        label: "Paid Expense (Rent, Bills, etc.)",
        debitType: ["expense"],
        creditType: ["asset"],
        defaultDesc: "Payment for "
    },
    {
        id: "revenue_cash",
        label: "Received Revenue (Sales, Services)",
        debitType: ["asset"],
        creditType: ["income", "revenue"],
        defaultDesc: "Service Revenue from "
    },
    {
        id: "asset_purchase",
        label: "Bought Asset (Equipment, Supplies)",
        debitType: ["asset"],
        creditType: ["asset", "liability"],
        defaultDesc: "Purchase of "
    },
    {
        id: "loan_received",
        label: "Borrowed Money (Loan)",
        debitType: ["asset"],
        creditType: ["liability"],
        defaultDesc: "Loan proceeds from "
    },
    {
        id: "petty_cash_expense",
        label: "Petty Cash Expense (Small)",
        debitType: ["expense"],
        creditType: ["asset"],
        defaultDesc: "Petty Cash: "
    },
    {
        id: "petty_cash_refill",
        label: "Petty Cash Refill (Reimbursement)",
        debitType: ["asset"],
        creditType: ["asset"],
        defaultDesc: "Reimburse Petty Cash"
    }
];

export default function AddTransactionModal({ accounts: initialAccounts }: { accounts: any[] }) {
    const [isOpen, setIsOpen] = useState(false);
    const [accounts, setAccounts] = useState(initialAccounts);
    const [description, setDescription] = useState("");
    const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
    const [debitAccount, setDebitAccount] = useState("");
    const [creditAccount, setCreditAccount] = useState("");
    const [amount, setAmount] = useState("");
    const [selectedScenario, setSelectedScenario] = useState<string>("");

    // Inline Account Creation State
    const [isAddingAccount, setIsAddingAccount] = useState(false);
    const [newAccountName, setNewAccountName] = useState("");
    const [newAccountType, setNewAccountType] = useState("asset");

    // Filter accounts based on selected scenario
    const filteredDebitAccounts = useMemo(() => {
        const scenario = SCENARIOS.find(s => s.id === selectedScenario);
        if (!scenario) return accounts;
        return accounts.filter(a => scenario.debitType.includes(a.type.toLowerCase()));
    }, [selectedScenario, accounts]);

    const filteredCreditAccounts = useMemo(() => {
        const scenario = SCENARIOS.find(s => s.id === selectedScenario);
        if (!scenario) return accounts;
        return accounts.filter(a => scenario.creditType.includes(a.type.toLowerCase()));
    }, [selectedScenario, accounts]);

    const handleAddAccount = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newAccountName) return;
        try {
            const acc = await createAccount({
                name: newAccountName,
                type: newAccountType,
            });
            setAccounts([...accounts, acc]);
            setNewAccountName("");
            setIsAddingAccount(false);
            // Auto-select if it matches the current side
            // (Wait for state update, simplified for now)
        } catch (err) {
            alert("Error creating account");
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!description || !date || !debitAccount || !creditAccount || !amount) return;

        try {
            await createTransaction({
                description,
                date,
                lines: [
                    { accountId: debitAccount, debit: parseFloat(amount), credit: 0 },
                    { accountId: creditAccount, debit: 0, credit: parseFloat(amount) },
                ],
            });
            setIsOpen(false);
            // Reset form
            setDescription("");
            setAmount("");
            setDebitAccount("");
            setCreditAccount("");
            setSelectedScenario("");
        } catch (err) {
            alert(err instanceof Error ? err.message : "Error creating transaction");
        }
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-8 right-8 bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg flex items-center gap-2 transition-all transform hover:scale-110 active:scale-95 z-20"
            >
                <Plus className="w-6 h-6" />
                <span className="font-semibold pr-2">Add Transaction</span>
            </button>
        );
    }

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-lg shadow-2xl animate-in fade-in zoom-in duration-200 overflow-hidden max-h-[95vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 z-10 font-sans">
                    <div>
                        <h2 className="text-2xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight">Record Journal Entry</h2>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-[10px] font-bold rounded-full uppercase">Analyze & Transcribe</span>
                        </div>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
                        <X className="w-6 h-6 text-zinc-400" />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto space-y-6">
                    {/* Inline Account Creation */}
                    {isAddingAccount ? (
                        <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-2xl p-5 animate-in slide-in-from-top-4 duration-300 shadow-lg">
                            <h3 className="text-sm font-black text-green-700 dark:text-green-400 mb-4 flex items-center gap-2">
                                <UserPlus className="w-4 h-4" /> CREATE NEW ACCOUNT
                            </h3>
                            <form onSubmit={handleAddAccount} className="space-y-3">
                                <input
                                    autoFocus
                                    placeholder="Account Name (e.g. Petty Cash)"
                                    value={newAccountName}
                                    onChange={(e) => setNewAccountName(e.target.value)}
                                    className="w-full bg-white dark:bg-zinc-900 border border-green-200 dark:border-green-800 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-green-500 outline-none shadow-sm"
                                />
                                <div className="grid grid-cols-2 gap-2">
                                    <select
                                        value={newAccountType}
                                        onChange={(e) => setNewAccountType(e.target.value)}
                                        className="bg-white dark:bg-zinc-900 border border-green-200 dark:border-green-800 rounded-xl px-4 py-3 text-sm"
                                    >
                                        <option value="asset">Asset</option>
                                        <option value="liability">Liability</option>
                                        <option value="equity">Equity</option>
                                        <option value="income">Income/Revenue</option>
                                        <option value="expense">Expense</option>
                                    </select>
                                    <div className="flex gap-2">
                                        <button type="submit" className="flex-1 bg-green-600 text-white font-bold rounded-xl text-xs hover:bg-green-700 transition-colors">SAVE</button>
                                        <button type="button" onClick={() => setIsAddingAccount(false)} className="px-4 bg-zinc-200 dark:bg-zinc-800 rounded-xl text-xs font-bold hover:bg-zinc-300 transition-colors">CANCEL</button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    ) : (
                        <button
                            onClick={() => setIsAddingAccount(true)}
                            className="w-full py-3 px-4 bg-zinc-50 dark:bg-zinc-800/50 border border-dashed border-zinc-300 dark:border-zinc-700 rounded-2xl text-[10px] font-black text-zinc-500 hover:text-blue-500 hover:border-blue-500 transition-all flex items-center justify-center gap-2 group"
                        >
                            <Plus className="w-3.5 h-3.5 group-hover:scale-125 transition-transform" />
                            MISSING AN ACCOUNT? CREATE ONE HERE
                        </button>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Transaction Details */}
                        <div className="space-y-4 bg-zinc-50/50 dark:bg-zinc-800/30 p-5 rounded-3xl border border-zinc-100 dark:border-zinc-800">
                            <div>
                                <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-2 ml-1">Event Description</label>
                                <input
                                    type="text"
                                    required
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
                                    placeholder="E.g., Payment for Rental"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-2 ml-1">Date</label>
                                    <input
                                        type="date"
                                        required
                                        value={date}
                                        onChange={(e) => setDate(e.target.value)}
                                        className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl px-4 py-3 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-2 ml-1">Total Value</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl px-4 py-3 text-sm font-mono font-bold"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Double Entry Logic */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between px-1">
                                <h3 className="text-xs font-black text-zinc-800 dark:text-zinc-200 uppercase tracking-wide">Account Assignments</h3>
                                <div className="p-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-[8px] font-black rounded uppercase">Double-Entry Req.</div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="group">
                                    <label className="flex items-center justify-between text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase mb-2">
                                        <span>Debit (Increase)</span>
                                        <Info className="w-3 h-3 text-zinc-300 group-hover:text-blue-500 transition-colors" />
                                    </label>
                                    <select
                                        required
                                        value={debitAccount}
                                        onChange={(e) => setDebitAccount(e.target.value)}
                                        className="w-full bg-zinc-50 dark:bg-zinc-800 border-2 border-transparent focus:border-blue-500 rounded-2xl px-4 py-4 text-sm outline-none transition-all shadow-md group-hover:translate-y-[-2px]"
                                    >
                                        <option value="">Choose Account</option>
                                        {accounts.map(acc => (
                                            <option key={acc.id} value={acc.id}>{acc.name} ({acc.type.toUpperCase()})</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="group">
                                    <label className="flex items-center justify-between text-[10px] font-black text-red-600 dark:text-red-400 uppercase mb-2">
                                        <span>Credit (Decrease)</span>
                                        <Info className="w-3 h-3 text-zinc-300 group-hover:text-blue-500 transition-colors" />
                                    </label>
                                    <select
                                        required
                                        value={creditAccount}
                                        onChange={(e) => setCreditAccount(e.target.value)}
                                        className="w-full bg-zinc-50 dark:bg-zinc-800 border-2 border-transparent focus:border-red-500 rounded-2xl px-4 py-4 text-sm outline-none transition-all shadow-md group-hover:translate-y-[-2px]"
                                    >
                                        <option value="">Choose Account</option>
                                        {accounts.map(acc => (
                                            <option key={acc.id} value={acc.id}>{acc.name} ({acc.type.toUpperCase()})</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {!amount || !debitAccount || !creditAccount ? (
                            <div className="p-4 bg-zinc-100 dark:bg-zinc-800/50 rounded-2xl border border-zinc-200 dark:border-zinc-700 text-center">
                                <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest italic animate-pulse">Waiting for complete balance...</p>
                            </div>
                        ) : (
                            <div className="p-4 bg-green-600 text-white rounded-2xl shadow-xl shadow-green-500/20 text-center animate-in zoom-in duration-300">
                                <p className="text-xs font-black uppercase tracking-widest">Balance Verified • Safe to Post</p>
                            </div>
                        )}

                        <button
                            type="submit"
                            className="w-full h-16 bg-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 text-white font-black rounded-3xl transition-all shadow-2xl flex items-center justify-center gap-4 group active:scale-[0.97] hover:bg-zinc-800 dark:hover:bg-white"
                        >
                            <CheckCircle2 className="w-6 h-6 group-hover:scale-125 transition-transform" />
                            COMMIT TO LEDGER
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
