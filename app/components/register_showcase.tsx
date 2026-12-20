import { Check } from "lucide-react";
import StatusChip from "./landing_status_chip";

// A sample first invoice, so a new user sees what they are about to make. Not a real account.
const LINES = [
    { item: "Logo design", amount: "Rp 4.500.000" },
    { item: "Brand guidelines", amount: "Rp 1.500.000" },
];

const PERKS = ["Free to start", "No credit card", "Sign up in a minute"];

// The coloured panel beside the register form: a preview of the user's first invoice.
export default function RegisterShowcase() {
    return (
        <div className="relative hidden h-full flex-col justify-between overflow-hidden rounded-xl bg-[var(--primary)] px-12 py-10 text-white md:flex lg:px-15">
            {/* A faint grid, like the paper the invoice sits on. */}
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:32px_32px]"
            />
            <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-24 size-96 rounded-full bg-indigo-300/25 blur-3xl" />

            <div className="relative flex items-center gap-2">
                <span aria-hidden className="grid size-7 place-items-center rounded-md bg-white text-xs font-bold text-[var(--primary)]">Ku</span>
                <p className="text-lg font-bold tracking-tight">Kuita</p>
            </div>

            <div className="relative mx-auto w-full max-w-md py-6">
                <h2 className="text-3xl font-bold leading-tight tracking-[-0.02em] lg:text-4xl">
                    Let&apos;s make your first&nbsp;invoice.
                </h2>
                <p className="mt-3 text-white/75 [@media(max-height:700px)]:hidden">
                    Create your account, and invoice number 001 is next.
                </p>

                {/* The invoice itself: a sheet of paper, tilted a little as if just put down. */}
                <div className="relative mt-8 rotate-[-2deg] rounded-lg bg-white p-6 text-[var(--ink)] shadow-[0_28px_56px_-20px_rgba(20,16,60,0.55)]">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--primary)]">Invoice</p>
                            <p className="mt-1 font-mono text-sm text-[var(--ink)]/60">INV/2026/001</p>
                        </div>
                        <StatusChip status="draft" />
                    </div>

                    <div className="mt-5">
                        <p className="text-xs text-[var(--ink)]/50">Billed to</p>
                        <p className="text-sm font-semibold">Your first client</p>
                    </div>

                    <div className="mt-5 space-y-2 border-t border-dashed border-[var(--rule)] pt-4 text-sm">
                        {LINES.map((line) => (
                            <div key={line.item} className="flex justify-between gap-4">
                                <span>{line.item}</span>
                                <span className="font-mono">{line.amount}</span>
                            </div>
                        ))}
                        <div className="flex justify-between gap-4 text-[var(--ink)]/55">
                            <span>PPN 11%</span>
                            <span className="font-mono">Rp 660.000</span>
                        </div>
                    </div>

                    <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-[var(--rule)] pt-4">
                        <span className="text-sm font-semibold">Total</span>
                        <span className="font-mono text-lg font-bold">Rp 6.660.000</span>
                    </div>
                </div>
            </div>

            <ul className="relative flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/85">
                {PERKS.map((perk) => (
                    <li key={perk} className="flex items-center gap-2">
                        <span className="grid size-5 place-items-center rounded-full bg-white/15">
                            <Check className="size-3" />
                        </span>
                        {perk}
                    </li>
                ))}
            </ul>
        </div>
    );
}
