import { createClient } from "@/lib/client";
import { toast } from "sonner";
import { create } from "zustand";

export interface CompanyData {
    id: number
    userId: string,
    companyName: string,
    companyDescription: string,
    companyType : string,
    companyEmail: string,
    companyPhoneNumber: string,
    companyAddress: string,
    country: string,
    companyUrl? : string,
    city: string,
    default_terms: string,
    default_notes: string,
}

// Stored in company_profile.company_type as the value; shown to the user as the label.
export const COMPANY_TYPES = [
    { value: "service", label: "Service" },
    { value: "product", label: "Product" },
    { value: "pns", label: "Product & Service" },
] as const;

export const companyTypeLabel = (value?: string | null) =>
    COMPANY_TYPES.find((t) => t.value === value)?.label ?? value ?? "";

interface Country {
    id: number,
    country_name: string,
    short_name: string,
    phone_prefix: string,
}

interface PhonePrefix {
    short_name: string,
    phone_prefix: string,
}

const mappingCompanyData = (raw: any) : CompanyData => ({
    id: raw.id,
    companyName: raw.company_name,
    userId: raw.user_id,
    companyDescription: raw.company_description,
    companyType: raw.company_type,
    companyEmail: raw.company_email,
    companyAddress: raw.company_address,
    companyPhoneNumber: raw.company_phone_number,
    country: raw.country,
    city: raw.city,
    default_notes: raw.default_notes,
    default_terms: raw.default_terms,
})

// A profile that has not been saved yet. id 0 tells saveCompanyUpdate to insert instead of update.
const emptyCompany = (userId: string): CompanyData => ({
    id: 0,
    userId,
    companyName: "",
    companyDescription: "",
    companyType: "",
    companyEmail: "",
    companyPhoneNumber: "",
    companyAddress: "",
    country: "",
    city: "",
    default_terms: "",
    default_notes: "",
})

interface CompanyStore {
    isLoading: boolean;
    isUpdating: boolean;
    company: CompanyData | null;
    phonePrefix: PhonePrefix[];
    countries: Country[];

    getCompany: () => void;
    getCountryPhonePrefix: () => void;
    getCountries: () => void;
    updateCompany: (patch: Partial<CompanyData>) => void;
    saveCompanyUpdate: (id: number, company: Partial<CompanyData>) => Promise<boolean>;
}

export const useCompanyStore = create<CompanyStore>((set, get) => ({
    isLoading: false,
    isUpdating: false,
    company: null,
    phonePrefix: [],
    countries: [],

    getCompany: async () => {
        const supabase = createClient();
        set({isLoading: true})

        try {
            const { data : { user }} = await supabase.auth.getUser();

            if (!user) {
                toast.error("You must be logged in");
                return false;
            }

            // maybeSingle: a new account has no company_profile row yet, which is not an error.
            const { data, error } = await supabase.from('company_profile').select('*').eq("user_id", user.id).maybeSingle();

            if (error) throw error;

            // No row yet: start from an empty profile (id 0). The first save creates the row.
            set({ company: data ? mappingCompanyData(data) : emptyCompany(user.id) })

            
        } catch (err:any) {
            toast.error(err.message);
        } finally {
            set({isLoading: false});
        }
    },

    getCountries: async () => {
        const supabase = createClient();

        try {
            const { data, error } = await supabase.from('countries').select('*');

            if (error) throw error;
            set({countries: data});
        } catch (err: any) {
            toast.error(err.message);
            return;
        }
    },

    getCountryPhonePrefix: async () => {
        const supabase = createClient();
        try {
            const { data: countries, error } = await supabase.from('countries').select('phone_prefix, short_name');

            if (error) throw error;
            set({phonePrefix: countries});

        } catch (err: any) {
            toast.error(err.message);
            return;
        }
    },

    updateCompany: (patch) => {
        set((state) => ({
            company: state.company ? {
                ...state.company,
                ...patch,
            } : null,
        }))
    },
    
    saveCompanyUpdate: async (id, company) => {
        const supabase = createClient();
        set({isUpdating: true})

        try {
            // const { company } = useCompanyStore.getState();
            const { data : { user }} = await supabase.auth.getUser();

            if (!user) {
                toast.error("You must be logged in");
                return false;
            }

            const payload = {
                company_name : company?.companyName,
                company_description: company?.companyDescription,
                company_type: company?.companyType,
                company_email : company?.companyEmail,
                company_phone_number: company?.companyPhoneNumber,
                company_address: company?.companyAddress,
                country: company?.country,
                city: company?.city,
                default_terms: company?.default_terms,
                default_notes: company?.default_notes,
                updated_at: new Date().toISOString()
            }

            let savedId = id;

            if (id) {
                const { error } = await supabase.from("company_profile").update(payload).eq("id", id).eq("user_id", user.id)
                if (error) throw error;
            } else {
                // First save for a new account: create the profile row.
                const { data, error } = await supabase
                    .from("company_profile")
                    .insert({ ...payload, user_id: user.id })
                    .select("id")
                    .single();
                if (error) throw error;
                savedId = data.id;
            }

            const { error : companyError } = await supabase.auth.updateUser({
                data: {
                    companySetup: true
                }
            })

            if (companyError) throw companyError;
            

            get().updateCompany({ ...company, id: savedId });

            // toast.success("Company updated!");
            return true;
        } catch (err: any) {
            toast.error(err.message);
            return false;
        } finally {
            set({isUpdating: false})
        }
    }
}))
