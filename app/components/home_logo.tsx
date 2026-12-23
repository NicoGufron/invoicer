import Link from "next/link";

// The Kuita logo as a way back to the main page, for pages without a navbar.
export default function HomeLogo() {
    return (
        <Link
            href="/"
            aria-label="Kuita, back to the main page"
            className="flex w-fit items-center gap-2 self-start rounded-md p-3 text-lg font-bold tracking-tight text-[var(--ink)] transition-opacity hover:opacity-70"
        >
            <span aria-hidden className="grid size-7 place-items-center rounded-md bg-[var(--primary)] text-xs text-white">Ku</span>
            Kuita
        </Link>
    );
}
