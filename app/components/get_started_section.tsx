import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

// Closing call to action plus the page footer.
export default function GetStartedSection() {
    return (
        <>
            <section className="bg-[var(--ink)] px-6 py-24 text-white md:py-28">
                <div className="mx-auto flex max-w-6xl flex-col gap-10 md:flex-row md:items-end md:justify-between">
                    <div className="max-w-2xl">
                        <h2 className="text-3xl font-bold tracking-[-0.02em] md:text-5xl">Stop keeping invoices in a spreadsheet.</h2>
                        <p className="mt-5 text-lg text-white/65">Free to start. Your first invoice takes a few minutes, and every one after that is quicker.</p>
                    </div>
                    <Link href="/register" className="shrink-0">
                        <Button className="h-12 bg-white px-6 text-[15px] font-semibold text-[var(--ink)] hover:bg-white/90">
                            Start free <ArrowRight />
                        </Button>
                    </Link>
                </div>
            </section>

            <footer className="bg-[var(--ink)] px-6 pb-10 text-sm text-white/45">
                <div className="mx-auto flex max-w-6xl flex-col gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        © {new Date().getFullYear()} Kuita · Made by{" "}
                        <a href="https://github.com/NicoGufron" target="_blank" rel="noopener noreferrer" className="text-white/70 hover:text-white">
                            Nico Gufron
                        </a>
                    </p>
                    <div className="flex gap-6">
                        <Link href="#faq" className="hover:text-white">FAQ</Link>
                        <Link href="/login" className="hover:text-white">Log in</Link>
                        <Link href="/register" className="hover:text-white">Sign up</Link>
                    </div>
                </div>
            </footer>
        </>
    );
}
