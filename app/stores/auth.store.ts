import { createClient } from "@/lib/client";
import { toast } from "sonner";
import { create } from "zustand";

type UserMetadata = {
    fullName: string,
    phoneNumber: string,
}

// Providers turned on in Supabase (Authentication → Sign In / Providers).
export type OAuthProvider = "github" | "google";

type AuthStore = {
    user: any,
    isLoading: boolean,
    isUpdatingProfile: boolean,

    login: (email: string, password: string) => Promise<boolean>;
    loginWithOAuth: (provider: OAuthProvider) => Promise<void>;
    logout: () => Promise<boolean>;
    initialize: () => void;
    createUser: (email: string, password: string, metadata: UserMetadata) => Promise<boolean>;
    updateUserProfile : (payload: any) => void;
    updateUserPassword: (password: string) => Promise<boolean>;
    sendForgotPassword: (email: string) => Promise<boolean>;
}

export const useAuthStore = create<AuthStore>()(
    (set, get) => ({
        user: null,
        isLoading: false,
        isUpdatingProfile: false,

        login: async (email, password) => {
            const supabase = createClient();
            set({ isLoading: true });
            try {

                const { error, data: { user } } = await supabase.auth.signInWithPassword({ email, password });

                if (error) {
                    throw new Error(error.message);
                }

                set({ user: user })

                return true;

            } catch (err: any) {
                toast.error(err.message);
                return false;
            } finally {
                set({ isLoading: false })
            }
        },

        // Sends the browser to the provider. It comes back through Supabase to
        // /auth/callback, which creates the session and goes on to the dashboard.
        loginWithOAuth: async (provider) => {
            const supabase = createClient();
            set({ isLoading: true });
            const { error } = await supabase.auth.signInWithOAuth({
                provider,
                options: {
                    redirectTo: `${window.location.origin}/auth/callback?next=/dashboard/home`,
                },
            });

            // On success the page is already navigating away, so keep the spinner.
            if (error) {
                toast.error(error.message);
                set({ isLoading: false });
            }
        },
        logout: async () => {
            const supabase = createClient();
            set({ isLoading: true });
            try {
                await supabase.auth.signOut();

                return true;

            } catch (err: any) {
                toast.error(err.message);
                return false;
            } finally {
                set({ isLoading: false });
            }
        },

        createUser: async (email, password, metadata) => {
            const supabase = createClient();
            set({ isLoading: true });
            try {
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            fullName: metadata.fullName,
                            phoneNumber: metadata.phoneNumber,
                            profileSetup: false,
                            companySetup: false,
                        }
                    }
                })

                if (error) {
                    toast.error(error.message);
                    return false;
                }

                return true
            } catch (err:any) {
                return false;
            } finally {
                set({ isLoading: false});
            }
        },

        updateUserProfile: async (payload) => {
            const supabase = createClient();
            set({isUpdatingProfile: true});

            try {
                const { error } = await supabase.auth.updateUser({
                    data: {
                      fullName: payload.fullName,
                      phoneNumber: payload.phoneNumber,
                    },
                    email: payload.email,
                })

                if (error) throw error;

                toast.success("Successfully updated profile")
            } catch (err: any) {
                toast.error(err.message);
            } finally {
                set({isUpdatingProfile: false})
            }
        },
        
        updateUserPassword: async (password) => {
            const supabase = createClient();
            set({isUpdatingProfile: true});

            try {
                const { error } = await supabase.auth.updateUser({
                    password: password,
                    // nonce: 
                })

                if (error) {
                    if (error.code === "same_password") {
                        toast.error("Password cannot be the same as before")
                        return false;
                    }
                    toast.error(`Something went wrong: ${error.message}`)
                    return false;
                }

                return true;
            } catch (err: any) {
                toast.error(err.message);
                return false;
            } finally {
                set({isUpdatingProfile: false});
            }
        },

        initialize: async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            set({ user })
        },

        sendForgotPassword: async (email: string) => {
            const supabase = createClient();
            set({ isLoading: true });

            try {
                const { error } = await supabase.auth.resetPasswordForEmail(email, {
                    redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
                });

                if (error) {
                    toast.error(error.message);
                    return false;
                }

                toast.success("Password reset email sent");
                return true;
            } catch (err: any) {
                toast.error(err.message);
                return false;
            } finally {
                set({ isLoading: false });
            }
        }

    }),
)