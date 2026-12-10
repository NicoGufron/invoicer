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
    isLoadingUpdatePartner: boolean,
    isLoadingDeletePartner: boolean,

    partners: Partner[],
    createPartner: (payload: CreatePartnerPayload) => Promise<boolean>;
    updatePartner: (id: number, payload: CreatePartnerPayload) => Promise<boolean>;
    deletePartner: (id: number) => Promise<boolean>;
    getPartners: () => Promise<void>;
}

export const usePartnerStore = create<PartnerStore>()((set) => ({
    isLoading: false,
    isLoadingCreatePartner: false,
    isLoadingUpdatePartner: false,
    isLoadingDeletePartner: false,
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

    updatePartner: async (id, payload) => {
        const supabase = createClient();
        set({isLoadingUpdatePartner: true});

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                toast.error("You must be logged in");
                return false;
            }

            const { data, error } = await supabase
                .from('partners')
                .update({ ...payload, updated_at: new Date().toISOString() })
                .eq('id', id)
                .eq('user_id', user.id)
                .select()
                .single();

            if (error) {
                toast.error(error.message);
                return false;
            }

            // Replace the edited partner in the list, without reloading it.
            set((state) => ({
                partners: state.partners.map((p) => (p.id === id ? (data as Partner) : p)),
            }));

            return true;
        } catch (err: any) {
            toast.error(err.message);
            return false;
        } finally {
            set({isLoadingUpdatePartner: false});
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
    },

    deletePartner: async (id: number) => {
        const supabase = createClient();
        set({isLoadingDeletePartner: true});

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                toast.error("You must be logged in");
                return false;
            }

            // Invoices link to their partner, so a partner that is in use must stay.
            const { count, error: countError } = await supabase
                .from('invoices')
                .select('id', { count: 'exact', head: true })
                .eq('partner_id', id)
                .eq('user_id', user.id);

            if (countError) throw countError;

            if (count) {
                toast.error(`This partner is used on ${count} invoice${count === 1 ? "" : "s"}, so it can't be deleted`);
                return false;
            }

            const { data, error } = await supabase
                .from('partners')
                .delete()
                .eq('id', id)
                .eq('user_id', user.id)
                .select('id');

            if (error) {
                // 23503: the database's foreign key still blocks it (an invoice the check above missed).
                toast.error(error.code === '23503'
                    ? "This partner is used on invoices, so it can't be deleted"
                    : error.message);
                return false;
            }

            // Nothing deleted: the partner is gone already or belongs to someone else.
            if (!data?.length) {
                toast.error("Partner not found");
                return false;
            }

            // Remove the deleted partner from the list, without reloading it.
            set((state) => ({
                partners: state.partners.filter((p) => p.id !== id),
            }));

            return true;
        } catch (err: any) {
            toast.error(err.message);
            return false;
        } finally {
            set({isLoadingDeletePartner: false});
        }
    }
}))