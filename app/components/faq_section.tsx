import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export default function FaqSection() {

    const burningQuestionsAndAnswers = [
        {
            value: "whatisinvoicer",
            question: "What is Invoicer?",
            answer: "Invoicer is a free software for helping small teams to be able to create invoices."
        },
        {
            value: "products",
            question: "What are the products of Invoicer?",
            answer: "Invoicer only have a reguler invoicing, although several products are being developed."
        },
        {
            value: "customtax",
            question: "Can I add taxes and discounts?",
            answer: "Yes. Give each line item a percentage or fixed discount, then add as many taxes as the invoice needs: PPN and PPh 23 are one click away, and you can add any other rate such as VAT, GST or sales tax. Taxes can be added to the total or withheld from it, and you can set default taxes for every new invoice. Invoicer shows tax amounts on your invoice but does not issue an official e-Faktur: PKP-registered businesses still create that in Coretax."
        },
        {
            value: "freeinvoicer",
            question: "Is Invoicer really free to start?",
            answer: "Yes, generate up to unlimited invoices at zero cost with full PDF and JSON export features. No credit card is required when signing up."
        },
        {
            value: "multiplepartner",
            question: "Can I store multiple partner and client contacts?",
            answer: "Yes, partner management allows you to store client addresses, client phone numbers, and tax IDs."
        },
        {
            value: "startinvoicer",
            question: "How do I start using Invoicer?",
            answer: "Simple, you have to create a new free account, setup your profile, and use the features that are available that suited to your needs."
        },
    ]

    return (
        <section id="faq" className="m-auto scroll-mt-28 bg-[#F2EFFF] px-4 pb-16 pt-28 sm:px-6 md:px-[5%] md:pb-[100px] md:pt-[148px]">
            <div className="uppercase tracking-wide text-sm font-bold text-[var(--primary)] pb-5 text-center">Got questions?</div>
            <div className="text-3xl text-center font-bold">Frequently Asked Questions</div>
            <div className="mt-10">
                <Accordion type={"single"} collapsible className="max-w-[1200px] m-auto">
                    {
                        burningQuestionsAndAnswers.map((item, index) => {
                            return (
                                <AccordionItem className="my-2.5 rounded-xl bg-white" key={index} value={item.value}>
                                                <AccordionTrigger className="my-2.5 px-4 text-left text-base font-bold sm:px-5 sm:text-lg">{item.question}</AccordionTrigger>
                                                <AccordionContent className="px-4 text-sm sm:px-5 sm:text-base">
                                        {item.answer}
                                    </AccordionContent>
                                </AccordionItem>
                            )
                        })
                    }
                </Accordion>
            </div>
        </section>
    );
}