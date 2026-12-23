"use client"

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, CircleCheck } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, fmt } from "@/lib/utils";
import { computeDashboardStats, DashboardInvoice, EarnedPeriod, MoneyStat, splitPrimary } from "@/lib/dashboard-stats";

const PERIODS: { value: EarnedPeriod; label: string }[] = [
    { value: "30d", label: "30 Days" },
    { value: "90d", label: "90 Days" },
    { value: "year", label: "This Year" },
    { value: "all", label: "All Time" },
];

// True only in the browser. "Overdue" and "due this week" depend on the user's
// own date, so the numbers are worked out there rather than on the server,
// whose clock may be in a different timezone.
const useIsClient = () => useSyncExternalStore(() => () => { }, () => true, () => false);

export default function DashboardStats({ invoices }: { invoices: DashboardInvoice[] }) {
    const isClient = useIsClient();
    const stats = useMemo(() => (isClient ? computeDashboardStats(invoices) : null), [invoices, isClient]);

    if (!stats) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-5 mt-2.5">
                {[0, 1, 2].map((i) => <Skeleton key={i} className="h-28 rounded-lg" />)}
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-5 mt-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-5">
                <StatCard title="Outstanding" stat={stats.outstanding} hint="Sent and not paid yet" />
                <StatCard title="Overdue" stat={stats.overdue} hint="Past the due date" tone={stats.overdue.count > 0 ? "danger" : "default"} />
                <StatCard title="Due in 7 days" stat={stats.dueSoon} hint="Coming up this week" />
            </div>

            <div>
                <p className="font-bold text-sm text-[var(--primary)] mb-2.5">Earned</p>
                <Tabs defaultValue="30d" className="w-full">
                    <TabsList className="w-full sm:w-fit">
                        {PERIODS.map((p) => <TabsTrigger key={p.value} value={p.value}>{p.label}</TabsTrigger>)}
                    </TabsList>
                    {PERIODS.map((p) => (
                        <TabsContent key={p.value} value={p.value}>
                            <StatCard title={`Paid to you · ${p.label}`} stat={stats.earned[p.value]} hint="By the date you marked them paid" tone="success" />
                        </TabsContent>
                    ))}
                </Tabs>
            </div>

            {stats.overdueList.length > 0 && (
                <div className="border border-red-200 rounded-lg bg-[var(--card)]">
                    <div className="flex items-center gap-2 p-4 border-b border-red-200">
                        <AlertCircle size={16} className="text-red-600" />
                        <p className="font-bold text-sm">Overdue invoices to follow up</p>
                    </div>
                    <ul>
                        {stats.overdueList.map((row) => (
                            <li key={row.id} className="border-b last:border-b-0">
                                <Link href={`/dashboard/invoice/edit/${row.id}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-gray-50 md:grid-cols-[1fr_1fr_auto_auto_auto] md:gap-5">
                                    <span className="font-medium truncate">{row.invoiceNumber}</span>
                                    <span className="text-muted-foreground truncate max-md:order-3 max-md:text-sm">{row.clientName}</span>
                                    <span className="font-bold max-md:text-right">{fmt(row.amount, row.currency)}</span>
                                    <span className="text-red-600 text-sm whitespace-nowrap max-md:order-4 max-md:text-right">
                                        {row.daysOverdue} {row.daysOverdue === 1 ? "day" : "days"} late
                                    </span>
                                    <ArrowRight size={16} className="max-md:hidden" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

function StatCard({ title, stat, hint, tone = "default" }: { title: string, stat: MoneyStat, hint: string, tone?: "default" | "danger" | "success" }) {
    const { primary, others } = splitPrimary(stat.totals);

    return (
        <div className={cn(
            "flex flex-col justify-between border border-input rounded-lg p-4 md:p-5 bg-[var(--card)] space-y-2.5 hover:-translate-y-1 transition-all hover:shadow-lg",
            tone === "danger" && "border-red-300",
        )}>
            <div className="flex items-center justify-between">
                <p className="font-bold text-sm text-[var(--primary)]">{title}</p>
                {tone === "success" && <CircleCheck size={16} className="text-green-600" />}
                {tone === "danger" && <AlertCircle size={16} className="text-red-600" />}
            </div>
            <p className={cn("text-xl font-bold break-words lg:text-2xl", tone === "danger" && "text-red-600")}>{fmt(primary[1], primary[0])}</p>
            {others.length > 0 && (
                <p className="text-sm text-muted-foreground">
                    {others.map(([currency, amount]) => `+ ${fmt(amount, currency)}`).join("  ·  ")}
                </p>
            )}
            <p className="text-xs text-muted-foreground">
                {stat.count} {stat.count === 1 ? "invoice" : "invoices"} · {hint}
            </p>
        </div>
    );
}
