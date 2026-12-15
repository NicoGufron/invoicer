import { createClient } from "@/lib/client";
import { toast } from "sonner";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import { useAuthStore } from "./auth.store";
import { INVOICE_STATUS, InvoiceStatus } from "@/lib/invoice-status";
import { DEFAULT_CURRENCY } from "@/lib/utils";
import { calcInvoiceTotals, calcLineAmount, normalizeTaxes, TaxLine } from "@/lib/invoice-totals";
import { counterYearFor, formatInvoiceNumber, InvoiceNumberFormat, normalizeInvoiceNumberFormat } from "@/lib/invoice-number";

// Re-exported so existing imports from the store keep working.
export { calcLineAmount };
export type { TaxLine };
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
    // Not saved. true while a new invoice shows the predicted next number: on first
    // save the database hands out the real one. Typing a number turns it off.
    autoNumber?: boolean,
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
    taxes: TaxLine[],
    totalAmount: number,
    discountRate: number;
    notes: string,
    terms: string,
    currency?: string,
    status?: InvoiceStatus | string,
    paidAt?: string | null,
}

const uid = () => crypto.randomUUID();

// What the client pays: after discounts, plus added taxes, minus withheld taxes.
export const calcInvoiceTotal = (items: LineItem[], taxes: TaxLine[] = []) =>
    calcInvoiceTotals(items, taxes).total;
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
    autoNumber: true,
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
    taxes: [],
    discountRate: 0,
    notes: "",
    terms: "",
    currency: DEFAULT_CURRENCY,
    status: INVOICE_STATUS.DRAFT,
    paidAt: null,
}

const mappingInvoice = (raw: any): InvoiceData => ({
    id: raw.id,
    invoiceNumber: raw.invoice_number,
    autoNumber: false,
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
    taxes: normalizeTaxes(raw.taxes),
    totalAmount: raw.total_amount,
    discountRate: raw.discount_rate,
    notes: raw.notes,
    terms: raw.terms,
    currency: raw.currency ?? DEFAULT_CURRENCY,
    status: raw.status ?? INVOICE_STATUS.DRAFT,
    paidAt: raw.paid_at ?? null,
})

// Postgres error code for a unique constraint, here invoices (user_id, invoice_number).
const UNIQUE_VIOLATION = "23505";
const isUniqueViolation = (err: unknown) =>
    typeof err === "object" && err !== null && (err as { code?: string }).code === UNIQUE_VIOLATION;

// Read from the database at save time rather than from the company store, which
// may not be loaded yet or may be older than a change made in another tab.
async function fetchInvoiceNumberFormat(userId: string): Promise<InvoiceNumberFormat> {
    const { data, error } = await createClient()
        .from("company_profile")
        .select("invoice_number_format")
        .eq("user_id", userId)
        .maybeSingle();
    if (error) throw error;
    return normalizeInvoiceNumberFormat(data?.invoice_number_format);
}

export type CreateInvoicePayload = Omit<InvoiceData, 'id' | 'created_at' | 'updated_at'>
interface InvoiceStore {
    isLoading: boolean;
    invoice: InvoiceData,
    invoices: InvoiceData[],

    updateInvoice: (patch: Partial<InvoiceData>) => void;

    addItem: () => void,
    removeItem: (id: string) => void;
    updateItem: (id: string, patch: Partial<LineItem>) => void;

    addTax: (tax: TaxLine) => void;
    updateTax: (id: string, patch: Partial<TaxLine>) => void;
    removeTax: (id: string) => void;

    setLogo: (url: string | null) => void;
    saveLogo: (file: File) => Promise<boolean>;
    removeLogo: () => Promise<boolean>;
    getLogo: () => Promise<void>;

    resetInvoice: () => void;

    // Returns the saved invoice's id, or null if saving failed.
    saveDraftInvoice: (id?: string) => Promise<string | null>;
    // The number the next new invoice would get, for showing before it is saved.
    getNextInvoiceNumber: (format: InvoiceNumberFormat, issueDate?: string) => Promise<string | null>;
    saveAndSendInvoice: (payload: InvoiceData, email: string) => void;
    deleteInvoice: (invoiceId: number) => Promise<boolean>;
    updateInvoiceStatus: (invoiceId: number, status: InvoiceStatus) => Promise<boolean>;

    getInvoices: () => void;
    getInvoice: (id: string) => void;
}


export const useInvoiceStore = create<InvoiceStore>((set, get) => ({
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

    addTax: (tax) => {
        set((state) => ({
            invoice: { ...state.invoice, taxes: [...state.invoice.taxes, tax] }
        }))
    },

    updateTax: (id, patch) => {
        set((state) => ({
            invoice: {
                ...state.invoice,
                taxes: state.invoice.taxes.map((t) => t.id === id ? { ...t, ...patch } : t)
            }
        }))
    },

    removeTax: (id) => {
        set((state) => ({
            invoice: { ...state.invoice, taxes: state.invoice.taxes.filter((t) => t.id !== id) }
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
        const { invoice } = get();

        // Check before anything reaches the database: a new invoice starts with
        // partnerId 0, which no partner has, and with automatic numbering a failed
        // insert would still use up an invoice number.
        if (!Number(invoice.partnerId)) {
            toast.error("Choose a partner before saving the invoice.");
            return null;
        }

        const supabase = createClient();
        set({ isLoading: true });

        try {

            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                toast.error("You must be logged in");
                return null;
            }

            const payload = {
                user_id: user.id,
                invoice_number: invoice.invoiceNumber,
                partner_id: invoice.partnerId,
                issue_date: invoice.issueDate,
                due_date: invoice.dueDate,
                items: invoice.items,
                taxes: invoice.taxes,
                notes: invoice.notes,
                terms: invoice.terms,
                company_name: invoice.companyName,
                company_address: invoice.companyAddress,
                company_email: invoice.companyEmail,
                company_number: invoice.companyNumber,
                logo_url: invoice.logoUrl,
                // Calculated here, not taken from state: the preview only updates
                // totalAmount while it is open, so it could be 0 or out of date.
                total_amount: calcInvoiceTotal(invoice.items, invoice.taxes),
                currency: invoice.currency ?? DEFAULT_CURRENCY,
                updated_at: new Date().toISOString()
            }

            if (id) {
                const { error } = await supabase.from("invoices").update(payload).eq('id', id).eq('user_id', user.id);

                if (error) throw error;

                toast.success("Draft updated!");
                return id;
            }

            // New invoice. Only new invoices start as drafts: editing must not reset a Sent or Paid status.
            if (!invoice.autoNumber) {
                const { data, error } = await supabase
                    .from("invoices")
                    .insert({ ...payload, status: INVOICE_STATUS.DRAFT })
                    .select("id")
                    .single();

                if (error) throw error;

                set((state) => ({ invoice: { ...state.invoice, id: data.id } }));
                toast.success("Draft saved!");
                return String(data.id);
            }

            // Automatic number: ask the database for the next one. If that number is
            // already taken (an invoice numbered by hand), take the next one, a few times at most.
            const format = await fetchInvoiceNumberFormat(user.id);
            for (let attempt = 0; attempt < 5; attempt++) {
                const { data: sequence, error: claimError } = await supabase.rpc("claim_invoice_number", {
                    p_year: counterYearFor(format, invoice.issueDate),
                });
                if (claimError) throw claimError;

                const invoiceNumber = formatInvoiceNumber(format, sequence, invoice.issueDate);
                const { data, error } = await supabase
                    .from("invoices")
                    .insert({ ...payload, invoice_number: invoiceNumber, status: INVOICE_STATUS.DRAFT })
                    .select("id")
                    .single();

                if (error?.code === UNIQUE_VIOLATION) continue;
                if (error) throw error;

                set((state) => ({
                    invoice: { ...state.invoice, id: data.id, invoiceNumber, autoNumber: false }
                }));
                toast.success(`Draft saved as ${invoiceNumber}`);
                return String(data.id);
            }

            throw new Error("Could not find a free invoice number. Check the next number in Settings.");
        } catch (err) {
            if (isUniqueViolation(err)) {
                const { invoice } = get();
                toast.error(`Invoice number ${invoice.invoiceNumber} is already used. Change it and save again.`);
            } else {
                toast.error(err instanceof Error ? err.message : (err as { message?: string })?.message ?? "Failed to save invoice");
            }
            return null;
        } finally {
            set({ isLoading: false });
        }
    },

    getNextInvoiceNumber: async (format, issueDate) => {
        const supabase = createClient();
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return null;

            const { data, error } = await supabase
                .from("invoice_counters")
                .select("next_number")
                .eq("user_id", user.id)
                .eq("year", counterYearFor(format, issueDate))
                .maybeSingle();
            if (error) throw error;

            // No counter yet for this year: the first invoice is number 1.
            return formatInvoiceNumber(format, data?.next_number ?? 1, issueDate);
        } catch (err) {
            console.error("Failed to get the next invoice number", err);
            return null;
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