import CompanyInfo from "@/app/components/company_info";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createClient } from "@/lib/server";
import { Info } from "lucide-react";
import ChangeProfileDetails from "../home/change_profile_details";
import ChangePassword from "../home/change_password";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import InvoicePreview from "@/app/components/invoice_preview";
import Settings from "@/app/components/change_settings";
import DeleteAccountDialog from "@/app/components/delete_account_dialog";

const TABS = ["personal", "company", "settings"];

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {

    // ?tab=company opens that tab (the dashboard's "Setup Now" link uses it).
    const { tab } = await searchParams;
    const defaultTab = tab && TABS.includes(tab) ? tab : "personal";

    const supabase = await createClient();

    const { data } = await supabase.auth.getUser();

    return (
        <section className="p-4 md:p-6">
            <h1 className="text-xl font-bold">Profile</h1>
            <p className="text-muted-foreground text-xs">Change your personal and company profile settings.</p>
            <div className="bg-white border-1 rounded-lg shadow-sm mt-5 p-4 md:p-5">
                <Tabs defaultValue={defaultTab}>
                    <TabsList variant={"line"} className="w-full sm:w-fit">
                        <TabsTrigger value="personal">Personal<span className="hidden sm:inline">Profile</span></TabsTrigger>
                        <TabsTrigger value="company">Company<span className="hidden sm:inline">Profile</span></TabsTrigger>
                        <TabsTrigger value="settings"><span className="hidden sm:inline">Invoice</span>Settings</TabsTrigger>
                    </TabsList>
                    <TabsContent value="personal">
                        <div className="flex flex-col items-start justify-start py-5 gap-6">
                            <Item variant={"outline"} className="bg-blue-50 w-full">
                                <ItemMedia><Info size={16}></Info></ItemMedia>
                                <ItemContent>
                                    <ItemTitle className="font-bold">Personal Profile Information</ItemTitle>
                                    <ItemDescription className="text-black">Login Kuita using <b>Email</b> and <b>Password</b></ItemDescription>
                                </ItemContent>
                            </Item>
                            <Field>
                                <FieldLabel className="font-bold">Full Name</FieldLabel>
                                <p>{data.user?.user_metadata.fullName}</p>
                            </Field>
                            <Field>
                                <FieldLabel className="font-bold">Email</FieldLabel>
                                <p>{data.user?.user_metadata.email}</p>
                            </Field>
                            <Field>
                                <FieldLabel className="font-bold">Phone Number</FieldLabel>
                                <p>{data.user?.user_metadata.phoneNumber}</p>
                            </Field>
                        </div>
                        <hr></hr>
                        <div className="flex flex-col gap-3 pt-5 md:flex-row md:items-center md:justify-between md:gap-5">

                            <span className="flex flex-col gap-3 sm:flex-row md:gap-5">
                                <ChangePassword></ChangePassword>
                                <ChangeProfileDetails user={data.user}></ChangeProfileDetails>
                            </span>
                            <DeleteAccountDialog></DeleteAccountDialog>
                        </div>
                    </TabsContent>

                    <TabsContent value="company">
                        <CompanyInfo></CompanyInfo>
                    </TabsContent>
                    <TabsContent value="settings">
                        <Settings></Settings>
                    </TabsContent>
                </Tabs>
            </div>
        </section>
    );
}