import StatusChip, { LandingStatus } from "./landing_status_chip";

// The life of one invoice. Each line describes what the app really does at that stage.
const STAGES: { status: LandingStatus; title: string; body: string }[] = [
    {
        status: "draft",
        title: "Write it",
        body: "Fill in the editor and watch the invoice update beside it. Taxes, discounts and totals are worked out as you type, and the number (INV/2026/017) is assigned for you.",
    },
    {
        status: "sent",
        title: "Send it",
        body: "Download the PDF, send it the way you usually do, and mark it Sent. From then on Invoicer counts it as money you're owed.",
    },
    {
        status: "overdue",
        title: "Chase it",
        body: "The day after the due date it turns red on your dashboard, with how many days late it is, so you know exactly who to follow up.",
    },
    {
        status: "paid",
        title: "Close it",
        body: "Mark it Paid when the money arrives. It moves into your earnings for the month, kept separate per currency.",
    },
];

export default function HowToSection() {
    return (
        <section id="how" className="scroll-mt-20 border-t border-[var(--rule)] px-6 py-24 md:py-32">
            <div className="mx-auto max-w-6xl">
                <div className="max-w-2xl">
                    <h2 className="text-3xl font-bold tracking-[-0.02em] text-[var(--ink)] md:text-4xl">One invoice, from draft to paid.</h2>
                    <p className="mt-4 text-lg text-[var(--ink)]/70">
                        Most invoicing tools stop once the PDF is made. Invoicer keeps going until the invoice is paid.
                    </p>
                </div>

                <ol className="mt-14 grid gap-px overflow-hidden rounded-xl border border-[var(--rule)] bg-[var(--rule)] sm:grid-cols-2 lg:grid-cols-4">
                    {STAGES.map((stage, index) => (
                        <li key={stage.status} className="flex flex-col bg-white p-6">
                            <div className="flex items-center justify-between">
                                <StatusChip status={stage.status} />
                                <span className="font-mono text-xs text-[var(--ink)]/35">0{index + 1}</span>
                            </div>
                            <h3 className="mt-6 text-lg font-bold text-[var(--ink)]">{stage.title}</h3>
                            <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink)]/65">{stage.body}</p>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
