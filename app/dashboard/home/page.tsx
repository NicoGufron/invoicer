import RecentInvoicesDashboard from "@/app/components/recent_invoices_dashboard";
import DashboardStats from "@/app/components/dashboard_stats";
import { DashboardInvoice } from "@/lib/dashboard-stats";
import { useAuthStore } from "@/app/stores/auth.store";
import { Button } from "@/components/ui/button";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Table, TableHeader } from "@/components/ui/table";
import { createClient } from "@/lib/server";
import { AlertCircle, AlertCircleIcon, ArrowRight, Banknote, Info } from "lucide-react";
import Link from "next/link";
import { getMissingSetup } from "@/lib/profile-setup";

export default async function Home() {

    const supabase = await createClient();

    const user = await supabase.auth.getUser();

    // Only the columns the dashboard needs. Totals are calculated in the browser
    // (see DashboardStats) so "overdue" uses the user's own date.
    const { data: invoiceRows, error: invoiceError } = user.data.user
        ? await supabase
            .from("invoices")
            .select("id, invoice_number, status, total_amount, currency, issue_date, due_date, paid_at, partners ( name )")
            .eq("user_id", user.data.user.id)
        : { data: null, error: null };
    const invoices = (invoiceRows ?? []) as unknown as DashboardInvoice[];

    const missingDetails = getMissingSetup(user.data.user?.user_metadata);
    // Open the profile tab that holds the first missing item.
    const setupHref = missingDetails[0]?.href ?? "/dashboard/profile";

    return (
        <div className="p-4 md:p-6">
            <h1 className="text-xl font-bold break-words md:text-2xl">Welcome, {user.data.user?.user_metadata.fullName}</h1>
            <div className="flex flex-col items-start justify-start">
                {missingDetails.length > 0 ? (
                    <Item variant="outline" className="mt-3 bg-white">
                        <ItemMedia><Info size={16}></Info></ItemMedia>
                        <ItemContent>
                            <ItemTitle className="font-bold">Complete your profile setup</ItemTitle>
                            <ItemDescription className="line-clamp-none">Add these details so they&apos;re ready when you create and download invoices:</ItemDescription>
                            <ul className="mt-1 list-disc pl-5 text-sm text-muted-foreground">
                                {missingDetails.map((item) => (
                                    <li key={item.label}>{item.label} <span className="text-xs">({item.where})</span></li>
                                ))}
                            </ul>
                        </ItemContent>
                        <ItemActions className="max-sm:w-full">
                            <Link className="max-sm:w-full" href={setupHref}>
                                <Button size="sm" className="cursor-pointer max-sm:h-10 max-sm:w-full">Setup Now</Button>
                            </Link>
                        </ItemActions>
                    </Item>
                ) : (
                    <></>
                )}

            </div>
            <div className="my-5">
                <p className="text-xl font-bold text-[var(--primary)]">Dashboard</p>
                {invoiceError ? (
                    // Most likely cause: the paid_at column has not been added yet.
                    <p className="mt-2.5 text-sm text-red-600">Could not load your invoice totals: {invoiceError.message}</p>
                ) : (
                    <DashboardStats invoices={invoices}></DashboardStats>
                )}
            </div>
            <hr className="my-5"></hr>
            <div className="">
                <p className="text-xl font-bold text-[var(--primary)]">Quick Links</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mt-3 gap-3 md:gap-5">

                    <Item variant={"outline"} className="bg-white" asChild>
                        <Link href="/dashboard/invoice/create">
                            <ItemContent>
                                <ItemTitle>Create New Invoice</ItemTitle>
                                <ItemDescription>Create and send invoice to your partner</ItemDescription>
                            </ItemContent>
                            <ItemActions>
                                <ArrowRight></ArrowRight>
                            </ItemActions>
                        </Link>
                    </Item>
                    <Item variant={"outline"} className="bg-white" asChild>
                        <Link href="/dashboard/partner/">
                            <ItemContent>
                                <ItemTitle>Add new Partner</ItemTitle>
                                <ItemDescription>Create a new partner and save for future use</ItemDescription>
                            </ItemContent>
                            <ItemActions>
                                <ArrowRight></ArrowRight>
                            </ItemActions>
                        </Link>
                    </Item>
                </div>
            </div>
            <hr className="my-5"></hr>
            <RecentInvoicesDashboard></RecentInvoicesDashboard>
        </div>
    )
}