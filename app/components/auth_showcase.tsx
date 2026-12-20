import { ArrowRight } from "lucide-react";
import Link from "next/link";
import StatusChip, { LandingStatus } from "./landing_status_chip";

// How Kuita works, told to someone who has never used it.
const STEPS: { title: string; body: string; status: LandingStatus }[] = [
    { title: "Write your invoice", body: "Taxes and totals add up as you type.", status: "draft" },
    { title: "Send it to your client", body: "Download the PDF and mark it Sent.", status: "sent" },
    { title: "Get paid", body: "We tell you if it runs late.", status: "paid" },
];

// The coloured panel beside the auth forms: a warm hello for first-time visitors.
export default function AuthShowcase() {
    return (
        <div className="relative hidden h-full flex-col justify-between overflow-hidden rounded-xl bg-[var(--primary)] px-12 py-10 text-white md:flex lg:px-15">
            {/* A faint grid, the same as on the register panel. */}
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:32px_32px]"
            />
            {/* Soft light in the corners so the panel isn't one flat colour. */}
            <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-white/10 blur-3xl" />
            <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-indigo-300/20 blur-3xl" />

            <div className="relative flex items-center gap-2">
                <span aria-hidden className="grid size-7 place-items-center rounded-md bg-white text-xs font-bold text-[var(--primary)]">Ku</span>
                <p className="text-lg font-bold tracking-tight">Kuita</p>
            </div>

            <div className="relative mx-auto w-full max-w-md py-6">
                <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white/90">
                    <span aria-hidden className="text-sm leading-none">👋</span> New here?
                </p>
                <h2 className="mt-4 text-3xl font-bold leading-tight tracking-[-0.02em] lg:text-4xl">
                    First time? Welcome&nbsp;in.
                </h2>
                <p className="mt-3 text-white/75 [@media(max-height:700px)]:hidden">
                    Kuita helps freelancers and small studios get paid. It only takes three steps.
                </p>

                <ol className="mt-7 space-y-3">
                    {STEPS.map((step, i) => (
                        <li key={step.title} className="flex items-center gap-4 rounded-xl bg-white px-4 py-3.5 text-[var(--ink)] shadow-[0_16px_32px_-16px_rgba(20,16,60,0.45)]">
                            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--primary)]/10 text-sm font-bold text-[var(--primary)]">
                                {i + 1}
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold">{step.title}</p>
                                <p className="text-xs text-[var(--ink)]/55">{step.body}</p>
                            </div>
                            <StatusChip status={step.status} className="hidden min-w-[72px] justify-center lg:inline-flex" />
                        </li>
                    ))}
                </ol>

                <Link
                    href="/register"
                    className="mt-7 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-[var(--primary)] transition hover:bg-white/90"
                >
                    Create your free account <ArrowRight className="size-4" />
                </Link>
            </div>

            <p className="relative text-sm text-white/65">
                Been here before? Good to see you again. Just log in on the left.
            </p>
        </div>
    );
}
