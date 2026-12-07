// Invoice statuses. The database column is a plain varchar, so this file is the
// single source of truth for which values are allowed.
export const INVOICE_STATUS = {
  DRAFT: "DRAFT",
  SENT: "SENT",
  PAID: "PAID",
} as const;

export type InvoiceStatus = (typeof INVOICE_STATUS)[keyof typeof INVOICE_STATUS];

// What the user sees. OVERDUE is never stored: it is a SENT invoice whose due
// date has passed, worked out at display time so it is always up to date.
export type DisplayStatus = InvoiceStatus | "OVERDUE";

export function getDisplayStatus(status: string | null | undefined, dueDate: string | null | undefined): DisplayStatus {
  if (status === INVOICE_STATUS.PAID) return INVOICE_STATUS.PAID;
  if (status === INVOICE_STATUS.SENT) {
    if (dueDate && isPastDue(dueDate)) return "OVERDUE";
    return INVOICE_STATUS.SENT;
  }
  // Anything unknown (including old rows with no status) counts as a draft.
  return INVOICE_STATUS.DRAFT;
}

function isPastDue(dueDate: string) {
  // due_date is a plain date ("2026-12-07"); the invoice is overdue from the day after.
  const today = new Date();
  const todayStr = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
  return dueDate.slice(0, 10) < todayStr;
}

export const STATUS_LABEL: Record<DisplayStatus, string> = {
  DRAFT: "Draft",
  SENT: "Sent",
  PAID: "Paid",
  OVERDUE: "Overdue",
};

export const STATUS_CLASS: Record<DisplayStatus, string> = {
  DRAFT: "bg-gray-400 text-white",
  SENT: "bg-blue-500 text-white",
  PAID: "bg-green-600 text-white",
  OVERDUE: "bg-red-600 text-white",
};
