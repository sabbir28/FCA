"use client";

import { useState, useTransition } from "react";
import { updateAccount } from "@/app/actions";
import {
    Pencil,
    Check,
    X,
    Plus,
    TrendingUp,
    TrendingDown,
    Wallet,
    Briefcase,
    Building2
} from "lucide-react";
import { cn } from "@/lib/utils";
import AddTransactionModal from "./AddTransactionModal"; // We can reuse the modal or create a specific one

const TYPE_ICONS: Record<string, any> = {
    asset: Wallet,
    liability: Building2,
    equity: Briefcase,
    income: TrendingUp,
    expense: TrendingDown,
};

const TYPE_COLORS: Record<string, string> = {
    asset: "text-blue-500 bg-blue-50 dark:bg-blue-900/20",
    liability: "text-red-500 bg-red-50 dark:bg-red-900/20",
    equity: "text-purple-500 bg-purple-50 dark:bg-purple-900/20",
    income: "text-green-500 bg-green-50 dark:bg-green-900/20",
    expense: "text-orange-500 bg-orange-50 dark:bg-orange-900/20",
};

export default function AccountsClient({ initialAccounts }: { initialAccounts: any[] }) {
    const [accounts, setAccounts] = useState(initialAccounts);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editName, setEditName] = useState("");
    const [isPending, startTransition] = useTransition();

    const handleEdit = (account: any) => {
        setEditingId(account.id);
        setEditName(account.name);
    };

    const handleSave = async (id: string) => {
        startTransition(async () => {
            try {
                await updateAccount(id, editName);
                setAccounts(prev => prev.map(a => a.id === id ? { ...a, name: editName } : a));
                setEditingId(null);
            } catch (err) {
                alert("Failed to update account");
            }
        });
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {accounts.map((account) => {
                    const Icon = TYPE_ICONS[account.type.toLowerCase()] || Wallet;
                    const colorClass = TYPE_COLORS[account.type.toLowerCase()] || "text-zinc-500 bg-zinc-50";
                    const isEditing = editingId === account.id;

                    return (
                        <div
                            key={account.id}
                            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all group relative overflow-hidden"
                        >
                            <div className="flex items-start justify-between mb-4 relative z-10">
                                <div className={cn("p-3 rounded-2xl", colorClass)}>
                                    <Icon className="w-5 h-5" />
                                </div>
                                <div className="text-right">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">{account.type}</span>
                                    <p className="font-mono font-black text-lg">${Number(account.balance).toLocaleString()}</p>
                                </div>
                            </div>

                            {isEditing ? (
                                <div className="space-y-3 relative z-10 animate-in fade-in zoom-in-95 duration-200">
                                    <input
                                        autoFocus
                                        value={editName}
                                        onChange={(e) => setEditName(e.target.value)}
                                        className="w-full bg-zinc-50 dark:bg-zinc-800 border-2 border-blue-500 rounded-xl px-3 py-2 text-sm font-bold outline-none"
                                    />
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleSave(account.id)}
                                            disabled={isPending}
                                            className="flex-1 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1 hover:opacity-90"
                                        >
                                            <Check className="w-3 h-3" /> Save
                                        </button>
                                        <button
                                            onClick={() => setEditingId(null)}
                                            className="px-4 bg-zinc-100 dark:bg-zinc-800 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-zinc-200"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="relative z-10">
                                    <h3 className="text-lg font-black text-zinc-900 dark:text-white uppercase tracking-tighter mb-1 truncate">{account.name}</h3>
                                    <button
                                        onClick={() => handleEdit(account)}
                                        className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <Pencil className="w-3 h-3" /> Edit Name
                                    </button>
                                </div>
                            )}

                            {/* Background Decal */}
                            <Icon className="absolute -bottom-4 -right-4 w-24 h-24 text-zinc-50 dark:text-zinc-800/20 -rotate-12 pointer-events-none" />
                        </div>
                    );
                })}

                {/* Add Account Card (Placeholder for now, could trigger the modal) */}
                <div className="border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 flex flex-col items-center justify-center text-center group hover:border-blue-500 transition-all cursor-pointer min-h-[160px]">
                    <div className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded-2xl mb-3 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
                        <Plus className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-black text-zinc-400 group-hover:text-blue-500 uppercase tracking-widest">Add New Category</span>
                </div>
            </div>
        </div>
    );
}
