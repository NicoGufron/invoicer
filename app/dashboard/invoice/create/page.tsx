import { createClient } from "@/lib/server";
import InvoiceLayout from "../invoice_layout";

export default async function CreateInvoice() {
    // Server Component: use the server client, which reads the session cookies.
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();

    return (
        <section className="p-4 md:p-6 min-h-auto flex flex-col">
            <InvoiceLayout user={user}></InvoiceLayout>
        </section>
    )
}
