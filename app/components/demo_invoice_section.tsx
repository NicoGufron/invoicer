"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import InvoiceEditorV2 from "./invoice_editor_v2";
import InvoicePreviewHero1 from "./invoice_preview_hero_1";

export default function DemoInvoiceSection() {
    const [showPreview, setShowPreview] = useState(false);

    return (
        <section id="demo" className="m-auto scroll-mt-28 bg-[#F2EFFF] px-4 pb-16 pt-28 sm:px-6 md:px-[5%] md:pb-[100px] md:pt-[148px]">
            <div className="uppercase tracking-wide text-sm font-bold text-[var(--primary)] pb-5">Interactive Sandbox</div>
            <div className="text-3xl font-bold">Try the Live Invoice Generator.</div>
            <div className="text-md max-w-[500px] pt-5">Update values on the left editor and watch the document compute totals in real time.</div>
            <Button
                type="button"
                variant="outline"
                className="mt-5 w-full md:hidden"
                aria-pressed={showPreview}
                onClick={() => setShowPreview((prev) => !prev)}
            >
                {showPreview ? "Edit invoice" : "Preview invoice"}
            </Button>
            <div className="grid grid-cols-1 items-start gap-5 pt-5 xl:grid-cols-2 xl:items-stretch">
                <div className={`rounded-xl bg-[#FFFFFF] shadow-lg ${showPreview ? "hidden md:block" : ""}`}>
                    <InvoiceEditorV2 user={undefined} demo showPreview={showPreview} onPreview={() => setShowPreview(prev => !prev)}></InvoiceEditorV2>
                </div>
                <div className={`${showPreview ? "block" : "hidden md:block"} h-[80vh] min-h-[32rem] overflow-hidden shadow-lg xl:sticky xl:top-5 xl:h-[calc(100vh-2.5rem)] xl:max-h-[calc(100vh-2.5rem)]`}>

                <InvoicePreviewHero1></InvoicePreviewHero1>
                </div>
            </div>
        </section>
    );
}