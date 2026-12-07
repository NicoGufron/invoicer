import { Button } from "@/components/ui/button";
import { Zap } from "lucide-react";
import Link from "next/link";

export default function GetStartedSection() {
    return (
        <section className="flex min-h-screen w-full flex-col items-center justify-center gap-5 bg-white px-4 pb-16 pt-24 md:pb-[100px] md:pt-[148px]">
            {/* <div className="uppercase tracking-wide text-sm font-bold text-[var(--green)] pb-5">Get started</div> */}
            <div className="flex w-full max-w-6xl flex-col items-center rounded-3xl bg-[var(--primary)] p-6 sm:p-10 md:p-16">

            <div className="mb-[15px] text-center text-3xl font-bold text-white sm:text-4xl">Start sending invoices<br></br>today.</div>
            <div className="text-center text-white">No credit card required. No complexity. Just clean, fast invoicing.</div>
            <div className="mt-8 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row sm:gap-5 md:mt-10">
                    <Link href="/login"><Button className="bg-white text-[var(--primary)] px-6 py-3 text-sm font-bold hover:bg-white/90">Create Invoice Now<Zap></Zap></Button></Link>
                    <Link href="#features"><Button variant={"default"} className="border border-input px-6 py-3 text-white text-sm font-bold">View Features</Button></Link>
                </div>
            <div className="flex flex-wrap justify-center gap-x-3 gap-y-2 pt-8 text-center text-sm text-white sm:gap-5 md:pt-10">
                    <p>Instant PDF Export</p>
                    <p>&bull;</p>
                    <p>Clean JSON Output</p>
                    <p>&bull;</p>
                    <p>No Credit Card Setup</p>


                </div>
            </div>
        </section>
    );
}