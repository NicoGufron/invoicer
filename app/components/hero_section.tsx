import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function HeroSection() {

    return (
        <section className="m-auto flex min-h-screen flex-col justify-between gap-5 px-4 pt-24 sm:px-6 md:px-0 md:pt-16">
            <div className="flex flex-1 flex-col items-center justify-center gap-5 bg-white py-10">

                <div className="flex w-full flex-col items-center gap-5">
                    <div className="rounded-xl bg-[var(--primary)] p-2.5 font-bold">
                        <p className="uppercase text-xs text-white tracking-wide">Built for freelancers & small teams</p>
                    </div>
                    <h1 className="max-w-4xl text-center text-3xl font-bold sm:text-4xl md:text-5xl">Create Professional Invoices in Seconds, <span className="text-[var(--primary)]">Get Paid Faster</span></h1>
                    <p className="w-full max-w-2xl text-center">The intuitive invoicing tool built for freelancers, agencies, and growing businesses. Real-time preview, instant PDF & JSON export, smart tax & discount calculations, and client partner management.</p>
                    <div className="flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row sm:gap-5">
                        <Link href="/login"><Button className="p-5">Start for free <span>→</span></Button></Link>
                        <Link href="#features"><Button className="p-5" variant={"outline"}>See features</Button></Link>
                    </div>
                </div>
                {/* <div className="border rounded-xl">
                    <InvoicePreviewHero></InvoicePreviewHero>
                </div> */}
            </div>
            <div className="bg-[var(--surface)]">
                <div className="grid grid-cols-1 gap-3 bg-[#F2EFFF] p-4 sm:grid-cols-3 sm:gap-5 sm:p-5">
                    <div className="flex flex-col items-center py-5 bg-white rounded-xl">
                        <p className="text-3xl font-bold text-[var(--primary)]">30<span className="text-[var(--primary)]">s</span></p>
                        <p className="text-sm pt-2.5">Average creation time</p>
                    </div>
                    <div className="flex flex-col items-center py-5 bg-white rounded-xl">
                        <p className="text-3xl font-bold"><span className="text-[var(--primary)]">∞</span></p>
                        <p className="text-sm pt-2.5">Invoice count - no cap, ever</p>
                    </div>

                    <div className="flex flex-col items-center py-5 bg-white rounded-xl">
                        <p className="text-3xl font-bold text-[var(--primary)]">3</p>
                        <p className="text-sm pt-2.5">Export formats: PDF, JSON, email</p>
                    </div>
                </div>
            </div>
        </section>
    )
}