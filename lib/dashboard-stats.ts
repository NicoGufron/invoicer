import { getDisplayStatus, INVOICE_STATUS } from "./invoice-status";
import { DEFAULT_CURRENCY } from "./utils";

export interface DashboardInvoice {
  id: number;
  invoice_number: string;
  status: string | null;
  total_amount: number | string | null;
  currency: string | null;
  issue_date: string;
  due_date: string;
  paid_at: string | null;
  partners: { name: string | null } | null;
}

// Amounts per currency. Different currencies are never added together.
export type MoneyByCurrency = Record<string, number>;

export interface MoneyStat {
  totals: MoneyByCurrency;
  count: number;
}

export type EarnedPeriod = "30d" | "90d" | "year" | "all";

export interface OverdueRow {
  id: number;
  invoiceNumber: string;
  clientName: string;
  amount: number;
  currency: string;
  dueDate: string;
  daysOverdue: number;
}

export interface DashboardStats {
  outstanding: MoneyStat;
  overdue: MoneyStat;
  dueSoon: MoneyStat;
  earned: Record<EarnedPeriod, MoneyStat>;
  overdueList: OverdueRow[];
}

const DAY = 86_400_000;

const emptyStat = (): MoneyStat => ({ totals: {}, count: 0 });

function add(stat: MoneyStat, currency: string, amount: number) {
  stat.totals[currency] = (stat.totals[currency] ?? 0) + amount;
  stat.count += 1;
}

// "2026-12-07" -> local midnight, so day maths is not shifted by the timezone.
function parseDate(d: string) {
  const [y, m, day] = d.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, day);
}

export function computeDashboardStats(invoices: DashboardInvoice[], now: Date = new Date()): DashboardStats {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const inAWeek = new Date(today.getTime() + 7 * DAY);
  const periodStart: Record<EarnedPeriod, Date | null> = {
    "30d": new Date(today.getTime() - 30 * DAY),
    "90d": new Date(today.getTime() - 90 * DAY),
    year: new Date(today.getFullYear(), 0, 1),
    all: null,
  };

  const stats: DashboardStats = {
    outstanding: emptyStat(),
    overdue: emptyStat(),
    dueSoon: emptyStat(),
    earned: { "30d": emptyStat(), "90d": emptyStat(), year: emptyStat(), all: emptyStat() },
    overdueList: [],
  };

  for (const inv of invoices) {
    const amount = Number(inv.total_amount) || 0;
    const currency = inv.currency || DEFAULT_CURRENCY;
    const status = getDisplayStatus(inv.status, inv.due_date);

    if (status === INVOICE_STATUS.PAID) {
      // Old paid invoices without paid_at fall back to the issue date.
      const paidOn = inv.paid_at ? new Date(inv.paid_at) : parseDate(inv.issue_date);
      for (const period of Object.keys(periodStart) as EarnedPeriod[]) {
        const start = periodStart[period];
        if (!start || paidOn >= start) add(stats.earned[period], currency, amount);
      }
      continue;
    }

    if (status === INVOICE_STATUS.SENT || status === "OVERDUE") {
      add(stats.outstanding, currency, amount);
      const due = parseDate(inv.due_date);

      if (status === "OVERDUE") {
        add(stats.overdue, currency, amount);
        stats.overdueList.push({
          id: inv.id,
          invoiceNumber: inv.invoice_number,
          clientName: inv.partners?.name || "-",
          amount,
          currency,
          dueDate: inv.due_date,
          daysOverdue: Math.round((today.getTime() - due.getTime()) / DAY),
        });
      } else if (due <= inAWeek) {
        add(stats.dueSoon, currency, amount);
      }
    }
    // Drafts are not money anyone owes yet, so they are left out.
  }

  // Longest overdue first: those are the ones to chase.
  stats.overdueList.sort((a, b) => b.daysOverdue - a.daysOverdue);
  return stats;
}

// Which currency to show large. IDR first for the Indonesian market; if the
// user has no IDR at all, the currency with the most money in it.
export function splitPrimary(totals: MoneyByCurrency): { primary: [string, number]; others: [string, number][] } {
  const entries = Object.entries(totals);
  if (entries.length === 0) return { primary: [DEFAULT_CURRENCY, 0], others: [] };

  const primaryCurrency = DEFAULT_CURRENCY in totals
    ? DEFAULT_CURRENCY
    : entries.reduce((a, b) => (b[1] > a[1] ? b : a))[0];

  return {
    primary: [primaryCurrency, totals[primaryCurrency]],
    others: entries.filter(([c]) => c !== primaryCurrency),
  };
}
