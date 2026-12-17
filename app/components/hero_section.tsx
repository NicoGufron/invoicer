import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import StatusChip, { LandingStatus } from "./landing_status_chip";

// Sample data for the picture on the right: what the invoice list looks like
// once a few invoices are out. Not real accounts.
const LEDGER: { number: string; client: string; amount: string; status: LandingStatus; note: string }[] = [
    { number: "INV/2026/014", client: "PT Sinar Kreatif", amount: "Rp 12.500.000", status: "overdue", note: "7 days late" },
    { number: "INV/2026/015", client: "Studio Rantai", amount: "Rp 4.200.000", status: "sent", note: "Due 20 Dec" },
    { number: "INV/2026/013", client: "CV Mekar Jaya", amount: "Rp 8.750.000", status: "paid", note: "Paid 1 Dec" },
    { number: "INV/2026/016", client: "Halcyon Pte Ltd", amount: "US$ 1,800.00", status: "draft", note: "Not sent yet" },
];

export default function HeroSection() {
    return (
        <section className="px-6 pb-20 pt-32 md:pb-28 md:pt-40">
            <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
                <div>
                    <p className="text-sm text-[var(--ink)]/60">Invoicing for freelancers and small studios</p>
                    <h1 className="mt-5 text-[2.6rem] font-bold leading-[1.05] tracking-[-0.03em] text-[var(--ink)] sm:text-6xl">
                        Get paid for the work you already&nbsp;did.
                    </h1>
                    <p className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--ink)]/70">
                        You did the work. Invoicer makes the invoice, with PPN and PPh&nbsp;23 worked out for you,
                        keeps track of it, and tells you when it&apos;s late.
                    </p>
                    <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
                        <Link href="/register">
                            <Button className="h-11 bg-[var(--primary)] px-5 text-[15px] font-semibold">
                                Start free <ArrowRight />
                            </Button>
                        </Link>
                        <Link href="#demo" className="text-[15px] font-medium text-[var(--ink)] underline decoration-[var(--rule)] decoration-2 underline-offset-[6px] hover:decoration-[var(--ink)]">
                            Try the editor without an account
                        </Link>
                    </div>
                    <p className="mt-5 text-sm text-[var(--ink)]/50">Free. No credit card. Sign up with Google, GitHub or email.</p>
                </div>

                {/* The product as the picture: an invoice list with each status. */}
                <div className="relative">
                    <div aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 rounded-xl border border-[var(--rule)] bg-white/60" />
                    <div className="relative rounded-xl border border-[var(--rule)] bg-white shadow-[0_1px_2px_rgba(28,27,34,0.04),0_12px_32px_-12px_rgba(28,27,34,0.18)]">
                        <div className="grid grid-cols-2 border-b border-[var(--rule)]">
                            <div className="px-4 py-4 sm:px-5">
                                <p className="text-xs text-[var(--ink)]/55">Outstanding</p>
                                <p className="mt-1 whitespace-nowrap font-mono text-base font-semibold tracking-tight text-[var(--ink)] sm:text-lg">Rp 16.700.000</p>
                            </div>
                            <div className="border-l border-[var(--rule)] px-4 py-4 sm:px-5">
                                <p className="text-xs text-[var(--ink)]/55">Overdue</p>
                                <p className="mt-1 whitespace-nowrap font-mono text-base font-semibold tracking-tight text-red-600 sm:text-lg">Rp 12.500.000</p>
                            </div>
                        </div>
                        <ul>
                            {LEDGER.map((row) => (
                                <li key={row.number} className="flex items-center gap-4 border-b border-[var(--rule)] px-4 py-3.5 sm:px-5 last:border-b-0">
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-[var(--ink)]">{row.client}</p>
                                        <p className="font-mono text-xs text-[var(--ink)]/50">{row.number}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="whitespace-nowrap font-mono text-sm text-[var(--ink)]">{row.amount}</p>
                                        <p className="hidden text-xs text-[var(--ink)]/50 sm:block">{row.note}</p>
                                        {/* Narrow screens: the chip sits under the amount instead of in its own column. */}
                                        <StatusChip status={row.status} className="mt-1 sm:hidden" />
                                    </div>
                                    <StatusChip status={row.status} className="hidden min-w-[88px] justify-center sm:inline-flex" />
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    );
}
