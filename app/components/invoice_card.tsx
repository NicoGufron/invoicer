import { getDisplayStatus, STATUS_CLASS, STATUS_LABEL } from "@/lib/invoice-status";
import { fmt } from "@/lib/utils";
import { formatDate } from "date-fns";
import type { ReactNode } from "react";

// A raw "invoices" database row (snake_case) with its joined partner.
export interface InvoiceCardRow {
    id: number,
    invoice_number: string,
    status: string | null,
    total_amount: number | string | null,
    currency: string | null,
    issue_date: string | null,
    due_date: string | null,
    partners?: { name?: string | null, email?: string | null } | null,
}

const day = (value: string | null) => value ? formatDate(value, "dd-MM-yyyy") : "-";

// One invoice on a phone, where the invoice tables are too wide to read.
export default function InvoiceCard({ invoice, action }: { invoice: InvoiceCardRow, action?: ReactNode }) {
    const status = getDisplayStatus(invoice.status, invoice.due_date);

    return (
        <div className="flex flex-col gap-3 rounded-xl border bg-white p-4 text-sm">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="font-bold break-words">{invoice.invoice_number}</p>
                    <p className="truncate text-muted-foreground">{invoice.partners?.name || "-"}</p>
                </div>
                <span className={`shrink-0 rounded-lg px-3 py-1 text-xs ${STATUS_CLASS[status]}`}>{STATUS_LABEL[status]}</span>
            </div>
            <p className="text-lg font-bold break-words">{fmt(Number(invoice.total_amount) || 0, invoice.currency ?? undefined)}</p>
            <div className="flex items-end justify-between gap-3">
                <div className="text-xs text-muted-foreground">
                    <p>Issued {day(invoice.issue_date)}</p>
                    <p>Due {day(invoice.due_date)}</p>
                </div>
                {action}
            </div>
        </div>
    );
}
