import { createClient } from "@/lib/client";
import { toast } from "sonner";
import { create } from "zustand";
export type PartnerType = 'Client' | 'Supplier' | 'Both';

export type Partner = {
    id: number,
    created_at: string,
    updated_at: string,
    user_id: string, // Supabase auth user id (uuid)
    name: string,
    email: string,
    phone: string,
    address: string,
    type: PartnerType,
}


// user_id is not part of the payload: the store sets it from the logged-in user.
export type CreatePartnerPayload = Omit<Partner, 'id' | 'created_at' | 'updated_at' | 'user_id'>

type PartnerStore = {
    isLoading: boolean,
    isLoadingCreatePartner: boolean,
    partners: Partner[],
    createPartner: (payload: CreatePartnerPayload) => Promise<boolean>;
    getPartners: () => Promise<void>;
}

export const usePartnerStore = create<PartnerStore>()((set) => ({
    isLoading: false,
    isLoadingCreatePartner: false,
    partners: [],
    
    createPartner: async (payload) => {
        const supabase = createClient();
        set({isLoadingCreatePartner: true});

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                toast.error("You must be logged in");
                return false;
            }

            const { data, error } = await supabase
                .from('partners')
                .insert({ ...payload, user_id: user.id })
                .select()
                .single();

            if (error) {
                toast.error(error.message);
                return false;
            }

            // Show the new partner straight away, without reloading the list.
            set((state) => ({ partners: [...state.partners, data as Partner] }));

            return true;
        } catch (err: any) {
            toast.error(err.message);
            return false;
        } finally {
            set({isLoadingCreatePartner: false});
        }
    },

    getPartners: async () => {
        const supabase = createClient();
        set ({isLoading: true});

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // Only this user's partners, even if a database policy is missing.
            const { data, error} = await supabase.from('partners').select('*').eq('user_id', user.id);

            if (error) {
                toast.error(error.message);
                return;
            }

            set({partners: data});
        } catch (err: any) {
            toast.error(err.message);
            return;
        } finally {
            set({isLoading: false})
        }
    }
}))