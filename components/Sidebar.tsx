"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    BookOpen,
    BarChart3,
    Scale,
    PieChart,
    Settings,
    ChevronRight,
    Search,
    ArrowRightLeft
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "General Ledger", href: "/ledger", icon: BookOpen },
    { name: "Reconciliation", href: "/reconciliation", icon: ArrowRightLeft },
    { name: "Chart of Accounts", href: "/accounts", icon: Settings },
    {
        name: "Reports",
        icon: BarChart3,
        children: [
            { name: "Trial Balance", href: "/reports/trial-balance", icon: Scale },
            { name: "Balance Sheet", href: "/reports/balance-sheet", icon: PieChart },
        ]
    },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="w-64 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex flex-col h-screen sticky top-0">
            <div className="p-6">
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center group-hover:rotate-12 transition-transform">
                        <Scale className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xl font-black tracking-tighter text-zinc-900 dark:text-white">LedgerFlow</span>
                </Link>
            </div>

            <nav className="flex-1 px-4 space-y-1">
                {NAV_ITEMS.map((item) => {
                    const isActive = pathname === item.href;

                    if (item.children) {
                        return (
                            <div key={item.name} className="space-y-1">
                                <div className="px-3 py-2 text-[10px] font-black text-zinc-400 uppercase tracking-widest mt-4">
                                    {item.name}
                                </div>
                                {item.children.map((child) => (
                                    <Link
                                        key={child.href}
                                        href={child.href}
                                        className={cn(
                                            "flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all group",
                                            pathname === child.href
                                                ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                                                : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-100"
                                        )}
                                    >
                                        <child.icon className={cn("w-4 h-4", pathname === child.href ? "text-blue-500" : "text-zinc-400")} />
                                        {child.name}
                                    </Link>
                                ))}
                            </div>
                        );
                    }

                    return (
                        <Link
                            key={item.href}
                            href={item.href || "#"}
                            className={cn(
                                "flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all group",
                                isActive
                                    ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900"
                                    : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-100"
                            )}
                        >
                            <item.icon className={cn("w-4 h-4", isActive ? "text-white dark:text-zinc-900" : "text-zinc-400")} />
                            {item.name}
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
                <button className="flex items-center gap-3 px-3 py-2 w-full rounded-xl text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all">
                    <Settings className="w-4 h-4" />
                    Settings
                </button>
            </div>
        </aside>
    );
}
