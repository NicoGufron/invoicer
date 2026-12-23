"use client"

import InvoiceEditorV2 from "@/app/components/invoice_editor_v2";
import InvoicePreview from "@/app/components/invoice_preview";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";

interface Props {
    user: User | null,
    id?: string,
}

// The preview page has a fixed width (see InvoicePreview), like paper.
const PREVIEW_WIDTH = 680;

export default function InvoiceLayout({ user, id }: Props ) {

    const previewRef = useRef<HTMLDivElement>(null);
    const paperRef = useRef<HTMLDivElement>(null);
    const [showPreview, setShowPreview] = useState(false);
    const [scale, setScale] = useState(1);

    // Shrink the page to fit narrow screens, so all of it is visible without
    // scrolling sideways.
    useEffect(() => {
        const paper = paperRef.current;
        if (!paper || !showPreview) return;

        const observer = new ResizeObserver(([entry]) => {
            if (entry.contentRect.width > 0) setScale(Math.min(1, entry.contentRect.width / PREVIEW_WIDTH));
        });
        observer.observe(paper);
        return () => observer.disconnect();
    }, [showPreview]);

    // Below xl the preview covers the screen: keep the editor behind it still,
    // and let Escape close it.
    useEffect(() => {
        if (!showPreview) return;

        const onKeyDown = (e: KeyboardEvent) => { if (e.key === "Escape") setShowPreview(false); };
        document.body.classList.add("max-xl:overflow-hidden");
        window.addEventListener("keydown", onKeyDown);
        return () => {
            document.body.classList.remove("max-xl:overflow-hidden");
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [showPreview]);

    return (
        <div className="flex flex-row gap-5 flex-1 min-w-0">
            <div className="border flex-1 min-w-0 rounded-xl bg-white mb-5 shadow-xl overflow-y-auto">
                <InvoiceEditorV2
                    user={user}
                    id={id}
                    showPreview={showPreview}
                    onPreview={() => setShowPreview(prev => !prev)}
                >

                </InvoiceEditorV2>
            </div>
            {/* xl and up: a column beside the editor. Smaller: a full-screen page over it.
                Closed, it stays mounted off-screen because it also keeps the total up to date. */}
            <div
                style={showPreview ? undefined : { position: "fixed", left: "-9999px", width: 600 }}
                className={showPreview
                    ? "fixed inset-0 z-40 flex flex-col bg-white xl:sticky xl:inset-auto xl:top-0 xl:z-auto xl:mb-5 xl:h-screen xl:shrink-0 xl:rounded-xl xl:border xl:shadow-xl"
                    : "top-0 h-screen overflow-hidden"}
                aria-hidden={!showPreview}
            >
                {showPreview && (
                    <div className="flex h-14 shrink-0 items-center justify-between border-b px-4 xl:hidden">
                        <p className="font-bold">Invoice preview</p>
                        <Button variant="ghost" onClick={() => setShowPreview(false)}><X></X>Close</Button>
                    </div>
                )}
                <div className="min-h-0 flex-1 overflow-y-auto p-3 xl:p-5">
                    <div ref={paperRef} className="mx-auto w-full max-w-[680px] xl:w-[680px]">
                        <div style={{ zoom: scale }}>
                            <InvoicePreview ref={previewRef}></InvoicePreview>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
