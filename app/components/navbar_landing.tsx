import { Button } from "@/components/ui/button";
import Link from "next/link";

const LINKS = [
    { href: "#how", label: "How it works" },
    { href: "#features", label: "Features" },
    { href: "#demo", label: "Try it" },
    { href: "#faq", label: "FAQ" },
];

export default function NavbarLanding() {
    return (
        <nav className="fixed inset-x-0 top-0 z-100 border-b border-[var(--rule)] bg-[var(--paper)]/90 backdrop-blur">
            <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
                <Link href="/" className="flex items-center gap-2 font-bold tracking-tight text-[var(--ink)]">
                    <span aria-hidden className="grid size-6 place-items-center rounded-[5px] bg-[var(--primary)] text-[11px] text-white">In</span>
                    Invoicer
                </Link>

                <div className="hidden items-center gap-7 text-sm text-[var(--ink)]/70 md:flex">
                    {LINKS.map((link) => (
                        <Link key={link.href} href={link.href} className="transition-colors hover:text-[var(--ink)]">{link.label}</Link>
                    ))}
                </div>

                <div className="flex items-center gap-2">
                    <Link href="/login" className="px-3 text-sm font-medium text-[var(--ink)]/80 hover:text-[var(--ink)]">Log in</Link>
                    <Link href="/register"><Button size="sm" className="bg-[var(--ink)] font-semibold hover:bg-[var(--ink)]/85">Start free</Button></Link>
                </div>
            </div>
        </nav>
    );
}
