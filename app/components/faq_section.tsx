import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const QUESTIONS = [
    {
        value: "free",
        question: "Is it really free?",
        answer: "Yes. Unlimited invoices, PDF and JSON export, client management and the dashboard, with no credit card needed to sign up.",
    },
    {
        value: "email",
        question: "Does Invoicer email invoices to my clients?",
        answer: "Not yet. Download the PDF and send it however you normally do (email, WhatsApp, a client portal), then mark the invoice as Sent. Invoicer tracks it from there and tells you when it's overdue.",
    },
    {
        value: "taxes",
        question: "Which taxes can I add?",
        answer: "PPN and PPh 23 are one click away, and you can add any other rate such as VAT, GST or sales tax. Each tax is either added to the total or withheld from it, and an invoice can have as many as it needs.",
    },
    {
        value: "efaktur",
        question: "Does it issue e-Faktur?",
        answer: "No. Invoicer shows the tax amounts on your invoice, but it isn't an official tax invoice. PKP-registered businesses still create the e-Faktur in Coretax.",
    },
    {
        value: "overdue",
        question: "How does Invoicer know an invoice is overdue?",
        answer: "Once you mark an invoice as Sent, Invoicer compares its due date with today. From the day after the due date it shows as Overdue, with how many days late, until you mark it Paid.",
    },
    {
        value: "signin",
        question: "How do I sign up?",
        answer: "With your Google or GitHub account, or with an email and password. Add your phone number and company details, and you're ready to save and download invoices.",
    },
];

export default function FaqSection() {
    return (
        <section id="faq" className="scroll-mt-20 border-t border-[var(--rule)] px-6 py-24 md:py-32">
            <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_2fr] lg:gap-20">
                <h2 className="text-3xl font-bold tracking-[-0.02em] text-[var(--ink)] md:text-4xl">Questions</h2>
                <Accordion type="single" collapsible className="border-t border-[var(--rule)]">
                    {QUESTIONS.map((item) => (
                        <AccordionItem key={item.value} value={item.value} className="border-b border-[var(--rule)]">
                            <AccordionTrigger className="py-5 text-left text-base font-semibold text-[var(--ink)] hover:no-underline">
                                {item.question}
                            </AccordionTrigger>
                            <AccordionContent className="pb-5 text-[15px] leading-relaxed text-[var(--ink)]/65">
                                {item.answer}
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </div>
        </section>
    );
}
