"use client"

import InvoiceEditorV2 from "@/app/components/invoice_editor_v2";
import InvoicePreview from "@/app/components/invoice_preview";
import { useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";

interface Props {
    user: User | null,
    id?: string,
}

export default function InvoiceLayout({ user, id }: Props ) {

    const previewRef = useRef<HTMLDivElement>(null);
    const [showPreview, setShowPreview] = useState(false);

    return (
        <div className="flex flex-row gap-5 flex-1">
            <div className="border flex-1 rounded-xl bg-white mb-5 shadow-xl overflow-y-auto">
                <InvoiceEditorV2 
                    user={user}
                    id={id}
                    showPreview={showPreview}
                    onPreview={() => setShowPreview(prev => !prev)}
                >

                </InvoiceEditorV2>
            </div>
            {/* <InvoicePreview ref={previewRef}></InvoicePreview> */}
            {/* <div className="fixed -left-[9999px] -top-[9999px]"> */}
            <div style={showPreview ? undefined : { position: "fixed", left: "-9999px", width: 600}} className={`border shadow-xl rounded-xl bg-white mb-5 p-5 top-0 h-screen overflow-y-auto ${showPreview ? 'sticky' : ''}`} aria-hidden={!showPreview}>
                {/* <p className="mb-5 font-bold text-lg">Live Preview</p> */}
                <InvoicePreview ref={previewRef}></InvoicePreview>
            </div>
        </div>
    );
}