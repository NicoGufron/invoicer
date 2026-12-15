// Invoice numbering: the format a user picks in Settings, and how a running
// number becomes an invoice number such as "INV/2026/12/004" or "004/INV/XII/2026".
//
// The running number itself comes from the database (claim_invoice_number in
// supabase/migrations/20261216_invoice_numbering.sql), so two saves can never get
// the same one. This file only turns that number into text.

export type MonthStyle = "none" | "number" | "roman";
export type NumberPosition = "end" | "start";

export interface InvoiceNumberFormat {
    prefix: string,
    separator: "/" | "-",
    includeYear: boolean,
    month: MonthStyle,
    digits: number,              // zero-padding: 3 -> 004
    position: NumberPosition,    // "end": INV/2026/004, "start": 004/INV/2026
    resetYearly: boolean,        // start again at 1 every January
}

export const DEFAULT_INVOICE_NUMBER_FORMAT: InvoiceNumberFormat = {
    prefix: "INV",
    separator: "/",
    includeYear: true,
    month: "none",
    digits: 3,
    position: "end",
    resetYearly: true,
};

export const MAX_PREFIX_LENGTH = 10;
export const MIN_DIGITS = 1;
export const MAX_DIGITS = 6;

const ROMAN_MONTHS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

// Stored JSON may be missing fields or come from an older version: fill the gaps
// with the defaults so formatting never sees undefined.
export function normalizeInvoiceNumberFormat(raw: unknown): InvoiceNumberFormat {
    const r = (raw && typeof raw === "object" ? raw : {}) as Partial<Record<keyof InvoiceNumberFormat, unknown>>;
    const d = DEFAULT_INVOICE_NUMBER_FORMAT;
    const digits = Number(r.digits);

    return {
        prefix: typeof r.prefix === "string" ? r.prefix.slice(0, MAX_PREFIX_LENGTH) : d.prefix,
        separator: r.separator === "-" ? "-" : r.separator === "/" ? "/" : d.separator,
        includeYear: typeof r.includeYear === "boolean" ? r.includeYear : d.includeYear,
        month: r.month === "number" || r.month === "roman" || r.month === "none" ? r.month : d.month,
        digits: Number.isInteger(digits) ? Math.min(MAX_DIGITS, Math.max(MIN_DIGITS, digits)) : d.digits,
        position: r.position === "start" ? "start" : r.position === "end" ? "end" : d.position,
        resetYearly: typeof r.resetYearly === "boolean" ? r.resetYearly : d.resetYearly,
    };
}

// The date the number is for: the invoice's issue date, so an invoice dated
// December gets December's month even if it is saved in January.
// "2026-12-15" is read as a calendar date, not converted through a time zone.
function dateParts(issueDate?: string) {
    const match = issueDate?.match(/^(\d{4})-(\d{2})/);
    if (match) return { year: Number(match[1]), month: Number(match[2]) };
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

export const invoiceYear = (issueDate?: string) => dateParts(issueDate).year;

export function formatInvoiceNumber(format: InvoiceNumberFormat, sequence: number, issueDate?: string): string {
    const { year, month } = dateParts(issueDate);
    const number = String(Math.max(1, Math.floor(sequence))).padStart(format.digits, "0");

    const period: string[] = [];
    if (format.month === "number") period.push(String(month).padStart(2, "0"));
    if (format.month === "roman") period.push(ROMAN_MONTHS[month - 1]);
    if (format.includeYear) {
        // Roman months are usually written month then year (XII/2026), numbers year then month (2026/12).
        if (format.month === "roman") period.push(String(year));
        else period.unshift(String(year));
    }

    const prefix = format.prefix.trim();
    const parts = format.position === "start"
        ? [number, prefix, ...period]
        : [prefix, ...period, number];

    return parts.filter(Boolean).join(format.separator);
}

// Which counter an invoice draws its number from (the invoice_counters.year column).
// With yearly reset each year has its own counter, so backdating an invoice into
// last year continues last year's numbers. Without it, one counter is used: year 0.
export const counterYearFor = (format: InvoiceNumberFormat, issueDate?: string) =>
    format.resetYearly ? invoiceYear(issueDate) : 0;
