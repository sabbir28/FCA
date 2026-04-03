import { LucideIcon } from "lucide-react";

interface SummaryCardProps {
    title: string;
    amount: string;
    icon: LucideIcon;
    trend?: string;
    trendType?: 'up' | 'down' | 'neutral';
}

export default function SummaryCard({ title, amount, icon: Icon, trend, trendType }: SummaryCardProps) {
    const trendColor = trendType === 'up' ? 'text-green-500' : trendType === 'down' ? 'text-red-500' : 'text-gray-500';

    return (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">{title}</h3>
                <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
                    <Icon className="w-5 h-5 text-zinc-600 dark:text-zinc-300" />
                </div>
            </div>
            <div className="flex items-baseline justify-between gap-1">
                <span className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{amount}</span>
                {trend && (
                    <span className={`text-xs font-semibold ${trendColor}`}>
                        {trend}
                    </span>
                )}
            </div>
        </div>
    );
}
