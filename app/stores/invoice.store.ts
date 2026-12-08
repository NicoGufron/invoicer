import { createClient } from "@/lib/client";
import { toast } from "sonner";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import { useAuthStore } from "./auth.store";
import { INVOICE_STATUS, InvoiceStatus } from "@/lib/invoice-status";
import { DEFAULT_CURRENCY } from "@/lib/utils";
export interface LineItem {
    id: string,
    name: string,
    description: string,
    quantity: number,
    discountType: "percentage" | "nominal",
    discount: number,
    rate: number,
}

export interface InvoiceData {
    id?: number,
    userId: string,
    invoiceNumber: string,
    issueDate: string,
    dueDate: string,
    companyName: string,
    companyAddress: string,
    companyEmail: string,
    companyNumber: string,
    partnerId: number,
    clientName?: string,
    clientAddress?: string,
    clientEmail?: string,
    clientNumber?: string,
    logoUrl: string | null,
    items: LineItem[];
    // taxRate: number;
    totalAmount: number,
    discountRate: number;
    notes: string,
    terms: string,
    currency?: string,
    status?: InvoiceStatus | string,
    paidAt?: string | null,
}

const uid = () => crypto.randomUUID();

// Same maths as the preview and the PDF: each line is quantity x rate minus its discount.
export const calcLineAmount = (item: LineItem) => {
    const gross = item.quantity * item.rate;
    if (!item.discount) return gross;
    const discount = item.discountType === "percentage" ? gross * (item.discount / 100) : item.discount;
    return gross - discount;
}

export const calcInvoiceTotal = (items: LineItem[]) =>
    items.reduce((sum, item) => sum + calcLineAmount(item), 0);
const year = new Date().getFullYear();

const defaultInvoice: InvoiceData = {
    userId: "",
    companyName: "Your Company",
    companyAddress: "123 Main St, City, State 00000",
    companyEmail: "hello@yourcompany.com",
    companyNumber: "",
    partnerId: 0,
    totalAmount: 0,
    clientName: "Client Name",
    clientAddress: "456 Client Ave, City, State 00000",
    clientEmail: "client@example.com",
    clientNumber: "",
    invoiceNumber: "INV/" + year + "/001",
    issueDate: new Date().toISOString().split("T")[0],
    dueDate: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
    logoUrl: null,
    items: [{
        id: uid(),
        name: "",
        description: "",
        discountType: "percentage",
        quantity: 1,
        discount: 0,
        rate: 100
    }],
    // taxRate: 0,
    discountRate: 0,
    notes: "",
    terms: "",
    currency: DEFAULT_CURRENCY,
    status: INVOICE_STATUS.DRAFT,
    paidAt: null,
}

const mappingInvoice = (raw: any): InvoiceData => ({
    invoiceNumber: raw.invoice_number,
    userId: raw.user_id,
    issueDate: raw.issue_date,
    dueDate: raw.due_date,
    companyName: raw.company_name,
    companyAddress: raw.company_address,
    companyEmail: raw.company_email,
    companyNumber: raw.company_number,
    partnerId: raw.partner_id,
    logoUrl: raw.logo_url,
    items: raw.items,
    // taxRate: raw.tax_rate,
    totalAmount: raw.total_amount,
    discountRate: raw.discount_rate,
    notes: raw.notes,
    terms: raw.terms,
    currency: raw.currency ?? DEFAULT_CURRENCY,
    status: raw.status ?? INVOICE_STATUS.DRAFT,
    paidAt: raw.paid_at ?? null,
})

export type CreateInvoicePayload = Omit<InvoiceData, 'id' | 'created_at' | 'updated_at'>
interface InvoiceStore {
    isLoading: boolean;
    invoice: InvoiceData,
    invoices: InvoiceData[],

    updateInvoice: (patch: Partial<InvoiceData>) => void;

    addItem: () => void,
    removeItem: (id: string) => void;
    updateItem: (id: string, patch: Partial<LineItem>) => void;

    setLogo: (url: string | null) => void;
    saveLogo: (file: File) => Promise<boolean>;
    removeLogo: () => Promise<boolean>;
    getLogo: () => Promise<void>;

    resetInvoice: () => void;

    saveDraftInvoice: (id?: string) => Promise<boolean>;
    saveAndSendInvoice: (payload: InvoiceData, email: string) => void;
    deleteInvoice: (invoiceId: number) => Promise<boolean>;
    updateInvoiceStatus: (invoiceId: number, status: InvoiceStatus) => Promise<boolean>;

    getInvoices: () => void;
    getInvoice: (id: string) => void;
}


export const useInvoiceStore = create<InvoiceStore>((set) => ({
    isLoading: false,
    invoice: defaultInvoice,
    invoices: [],

    updateInvoice: (patch) => {
        set((state) => ({
            invoice: {
                ...state.invoice,
                ...patch,
            },
        }))
    },

    addItem: () => {
        set((state) => ({
            invoice: {
                ...state.invoice,
                items: [
                    ...state.invoice.items, {
                        id: uid(),
                        name: "",
                        description: "",
                        quantity: 1,
                        discountType: "percentage",
                        discount: 0,
                        rate: 0
                    }
                ]
            }
        }))
    },

    removeItem: (id) => {
        set((state) => ({
            invoice: {
                ...state.invoice,
                items: state.invoice.items.filter((i) => i.id !== id)
            }
        }))
    },

    updateItem: (id, patch) => {
        set((state) => ({
            invoice: {
                ...state.invoice,
                items: state.invoice.items.map((i) => i.id === id ? { ...i, ...patch } : i)
            }
        }))
    },

    getLogo: async () => {
        const supabase = createClient();
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data: company, error } = await supabase
                .from('company_profile')
                .select('company_logo')
                .eq('user_id', user.id)
                .maybeSingle();

            if (error) throw error;

            // No logo saved yet: keep logoUrl null so the upload button shows
            // instead of a broken image pointing at ".../logo/null".
            const logoUrl = company?.company_logo
                ? supabase.storage.from('logo').getPublicUrl(company.company_logo).data.publicUrl
                : null;

            set((state) => ({
                invoice: {
                    ...state.invoice,
                    logoUrl,
                }
            }))
        } catch (error) {
            console.error(error);
            toast.error("Failed to fetch logo");
        }
    },

    setLogo: (url) => {
        set((state) => ({
            invoice: {
                ...state.invoice,
                logoUrl: url
            }
        }))
    },

    saveLogo: async (file) => {
        const supabase = createClient();
        if (!file) return false;

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                toast.error("You must be logged in");
                return false;
            }

            // Remember the current file so it can be deleted after the new one is saved.
            const { data: current, error: currentError } = await supabase
                .from('company_profile')
                .select('company_logo')
                .eq('user_id', user.id)
                .maybeSingle();
            if (currentError) throw currentError;
            const oldPath: string | null = current?.company_logo ?? null;

            const ext = file.name.split('.').pop();
            // A new filename per upload means browsers never show a cached old logo.
            const path = `${user.id}/${Date.now()}.${ext}`;

            const { error: uploadError } = await supabase.storage
                .from('logo')
                .upload(path, file, { contentType: file.type });
            if (uploadError) throw uploadError;

            // A new account may have no profile row yet: create it rather than updating nothing.
            const { error: updateError } = current
                ? await supabase
                    .from('company_profile')
                    .update({ company_logo: path })
                    .eq('user_id', user.id)
                : await supabase
                    .from('company_profile')
                    .insert({ user_id: user.id, company_logo: path });
            if (updateError) {
                // The profile still points at the old logo, so don't leave the new file behind.
                await supabase.storage.from('logo').remove([path]);
                throw updateError;
            }

            if (oldPath && oldPath !== path) {
                const { error: removeError } = await supabase.storage.from('logo').remove([oldPath]);
                // The new logo is saved; a leftover old file is not worth failing over.
                if (removeError) console.error("Failed to delete old logo", removeError);
            }

            return true;

        } catch (error) {
            console.error(error);
            toast.error(`Failed to save logo: ${error instanceof Error ? error.message : "unknown error"}`);
            return false;
        }
    },

    removeLogo: async () => {
        const supabase = createClient();

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                toast.error("You must be logged in");
                return false;
            }

            const { data: current, error: currentError } = await supabase
                .from('company_profile')
                .select('company_logo')
                .eq('user_id', user.id)
                .maybeSingle();
            if (currentError) throw currentError;

            const { error: updateError } = await supabase
                .from('company_profile')
                .update({ company_logo: null })
                .eq('user_id', user.id);
            if (updateError) throw updateError;

            if (current?.company_logo) {
                const { error: removeError } = await supabase.storage.from('logo').remove([current.company_logo]);
                if (removeError) console.error("Failed to delete logo file", removeError);
            }

            set((state) => ({
                invoice: {
                    ...state.invoice,
                    logoUrl: null,
                }
            }))

            return true;
        } catch (error) {
            console.error(error);
            toast.error(`Failed to remove logo: ${error instanceof Error ? error.message : "unknown error"}`);
            return false;
        }
    },

    resetInvoice: () => {
        set({ invoice: defaultInvoice })
    },

    saveDraftInvoice: async (id) => {
        const supabase = createClient();
        set({ isLoading: true });

        try {

            const { invoice } = useInvoiceStore.getState();
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                toast.error("You must be logged in");
                return false;
            }

            const payload = {
                user_id: user?.id,
                invoice_number: invoice.invoiceNumber,
                partner_id: invoice.partnerId,
                issue_date: invoice.issueDate,
                due_date: invoice.dueDate,
                items: invoice.items,
                notes: invoice.notes,
                terms: invoice.terms,
                company_name: invoice.companyName,
                company_address: invoice.companyAddress,
                company_email: invoice.companyEmail,
                company_number: invoice.companyNumber,
                logo_url: invoice.logoUrl,
                // Calculated here, not taken from state: the preview only updates
                // totalAmount while it is open, so it could be 0 or out of date.
                total_amount: calcInvoiceTotal(invoice.items),
                currency: invoice.currency ?? DEFAULT_CURRENCY,
                updated_at: new Date().toISOString()
            }

            if (!id) {

                // Only new invoices start as drafts. Editing must not reset a Sent or Paid status.
                const { error } = await supabase.from("invoices").insert({ ...payload, status: INVOICE_STATUS.DRAFT });

                if (error) throw error;
                toast.success("Draft saved!");
            } else {
                const { error } = await supabase.from("invoices").update(payload).eq('id', id).eq('user_id', user?.id);

                if (error) throw error;

                toast.success("Draft updated!");

            }
            return true;
        } catch (err: any) {
            toast.error(err.message);
            return false;
        } finally {
            set({ isLoading: false });
        }
    },

    saveAndSendInvoice: (payload, email) => {

    },

    getInvoices: async () => {
        const supabase = createClient();
        set({ isLoading: true });

        const { data: { user } } = await supabase.auth.getUser();

        try {
            const { data, error } = await supabase.from('invoices')
                .select(`*,
                partners (
                    name,
                    email,
                    address,
                    phone
                )
            `).eq("user_id", user?.id).order("created_at", { ascending: false });

            if (error) {
                throw error;
            }

            set({ invoices: data });
        } catch (err: any) {
            toast.error(err.message);
            return;
        } finally {
            set({ isLoading: false });
        }
    },

    getInvoice: async (id) => {
        const supabase = createClient();

        const { data: { user } } = await supabase.auth.getUser();

        try {
            const { data, error } = await supabase.from('invoices')
                .select(`*`).eq("user_id", user?.id).eq("id", id).single();

            if (error) {
                throw error;
            }

            const mappedData = mappingInvoice(data);

            set({ invoice: mappedData });
        } catch (err: any) {

        }
    },

    deleteInvoice: async (invoiceId) => {
        const supabase = createClient();
        set({ isLoading: true });

        try {
            const { error } = await supabase.from('invoices').delete().eq('id', invoiceId);

            if (error) throw error;

            set((state) => ({
                invoices: state.invoices.filter((i) => i.id !== invoiceId)
            }))

            return true;
        } catch (err: any) {
            toast.error(err.message);
            return false;
        } finally {
            set({ isLoading: false });
        }
    },

    updateInvoiceStatus: async (invoiceId, status) => {
        const supabase = createClient();

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                toast.error("You must be logged in");
                return false;
            }

            const patch = {
                status,
                // paid_at records when the money arrived, so earnings land in the right month.
                // Moving an invoice out of Paid clears it.
                paid_at: status === INVOICE_STATUS.PAID ? new Date().toISOString() : null,
                updated_at: new Date().toISOString(),
            };

            const { error } = await supabase
                .from('invoices')
                .update(patch)
                .eq('id', invoiceId)
                .eq('user_id', user.id);

            if (error) throw error;

            set((state) => ({
                invoices: state.invoices.map((i) => i.id === invoiceId ? { ...i, ...patch } : i)
            }))

            return true;
        } catch (err) {
            toast.error(`Failed to update status: ${err instanceof Error ? err.message : "unknown error"}`);
            return false;
        }
    },
}))