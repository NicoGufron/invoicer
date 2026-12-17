// What the editor handles, as a plain list. Only things the app actually does.
const DETAILS = [
    {
        title: "PPN and PPh 23 in one click",
        body: "Add as many taxes as an invoice needs, added to the total or withheld from it, plus VAT, GST or any rate you type. Set your usual taxes once as defaults.",
    },
    {
        title: "Rupiah, dollars, or anything else",
        body: "Choose the currency per invoice. Your dashboard keeps each currency separate, so totals are never mixed.",
    },
    {
        title: "Numbering you don't have to think about",
        body: "INV/2026/001 or your own format, counted per year. A number is never handed out twice.",
    },
    {
        title: "Clients saved once",
        body: "Keep each client's email, phone number and address. Pick them on a new invoice and their details fill in.",
    },
    {
        title: "Discounts per line",
        body: "A percentage or a fixed amount on any line item, shown clearly on the invoice so the client sees what they're saving.",
    },
    {
        title: "Your logo, a clean A4 PDF",
        body: "Your company details and logo on every invoice, exported as a PDF ready to send, or as JSON for your own records.",
    },
];

export default function FeatureSection() {
    return (
        <section id="features" className="scroll-mt-20 border-t border-[var(--rule)] px-6 py-24 md:py-32">
            <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_2fr] lg:gap-20">
                <div>
                    <h2 className="text-3xl font-bold tracking-[-0.02em] text-[var(--ink)] md:text-4xl">The details, handled.</h2>
                    <p className="mt-4 text-lg text-[var(--ink)]/70">
                        Built around how invoices work for Indonesian freelancers and studios, and just as usable for clients abroad.
                    </p>
                </div>

                <dl className="grid gap-x-12 sm:grid-cols-2">
                    {DETAILS.map((item) => (
                        <div key={item.title} className="border-t border-[var(--rule)] py-6">
                            <dt className="font-bold text-[var(--ink)]">{item.title}</dt>
                            <dd className="mt-2 text-[15px] leading-relaxed text-[var(--ink)]/65">{item.body}</dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
}
