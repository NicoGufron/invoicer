import { cn } from "@/lib/utils";

export type LandingStatus = "draft" | "sent" | "overdue" | "paid";

// Softer versions of the app's status colours, for the landing page.
const STYLE: Record<LandingStatus, { label: string; className: string; dot: string }> = {
    draft: { label: "Draft", className: "bg-stone-100 text-stone-600", dot: "bg-stone-400" },
    sent: { label: "Sent", className: "bg-blue-50 text-blue-700", dot: "bg-blue-500" },
    overdue: { label: "Overdue", className: "bg-red-50 text-red-700", dot: "bg-red-500" },
    paid: { label: "Paid", className: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
};

export default function StatusChip({ status, className }: { status: LandingStatus; className?: string }) {
    const style = STYLE[status];
    return (
        <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", style.className, className)}>
            <span aria-hidden className={cn("size-1.5 rounded-full", style.dot)} />
            {style.label}
        </span>
    );
}
