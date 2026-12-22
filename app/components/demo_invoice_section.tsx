"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import InvoiceEditorV2 from "./invoice_editor_v2";
import InvoicePreviewHero1 from "./invoice_preview_hero_1";

export default function DemoInvoiceSection() {
    const [showPreview, setShowPreview] = useState(false);

    return (
        <section id="demo" className="scroll-mt-20 border-t border-[var(--rule)] bg-[#EFEDE6] px-3 py-16 md:px-4 md:py-20">
            <div className="mx-auto max-w-[100rem]">
                <div className="mx-auto max-w-[73rem] px-3 md:px-2">
                    <h2 className="max-w-2xl text-3xl font-bold tracking-[-0.02em] text-[var(--ink)] md:text-4xl">Try it here. No account needed.</h2>
                    <p className="mt-4 max-w-2xl text-lg text-[var(--ink)]/70">
                        This is the real editor. Change a price, add a tax, switch the currency, and the invoice beside it updates.
                    </p>
                </div>
                <Button
                    type="button"
                    variant="outline"
                    className="mt-8 w-full md:hidden"
                    aria-pressed={showPreview}
                    onClick={() => setShowPreview((prev) => !prev)}
                >
                    {showPreview ? "Edit invoice" : "Preview invoice"}
                </Button>
                <div className="mt-10 grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                    <div className={`rounded-xl border border-[var(--rule)] bg-white ${showPreview ? "hidden md:block" : ""}`}>
                        <InvoiceEditorV2 user={undefined} demo showPreview={showPreview} onPreview={() => setShowPreview(prev => !prev)}></InvoiceEditorV2>
                    </div>
                    {/* Side by side (xl), the preview is one screen tall and sticks below the
                        nav while the editor scrolls past, stopping at the end of the editor.
                        Stacked, it keeps a fixed height. */}
                    <div className={`${showPreview ? "block" : "hidden md:block"} h-[80vh] min-h-[32rem] overflow-hidden rounded-xl border border-[var(--rule)] xl:sticky xl:top-20 xl:h-[calc(100vh-6rem)] xl:min-h-0`}>
                        <InvoicePreviewHero1></InvoicePreviewHero1>
                    </div>
                </div>
            </div>
        </section>
    );
}
