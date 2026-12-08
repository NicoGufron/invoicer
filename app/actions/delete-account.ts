"use server";

import { createAdminClient } from "@/lib/admin";
import { createClient } from "@/lib/server";

type Result = { ok: true } | { ok: false; error: string };

// Deletes the signed-in user's data and their auth account.
// The user id comes from the session cookie, never from the client, so a
// user can only ever delete themselves.
export async function deleteAccount(): Promise<Result> {
    const supabase = await createClient();
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError || !user) {
        return { ok: false, error: "You are not signed in." };
    }

    const admin = createAdminClient();

    try {
        // Company logo in storage (tables don't clean this up on their own).
        const { data: company } = await admin
            .from("company_profile")
            .select("company_logo")
            .eq("user_id", user.id)
            .maybeSingle();

        if (company?.company_logo) {
            const { error } = await admin.storage.from("logo").remove([company.company_logo]);
            if (error) console.error("Failed to delete logo", error);
        }

        // App data owned by the user.
        for (const table of ["invoices", "partners", "company_profile"]) {
            const { error } = await admin.from(table).delete().eq("user_id", user.id);
            if (error) throw new Error(`Failed to delete ${table}: ${error.message}`);
        }

        // Finally the auth user itself.
        const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
        if (deleteError) throw deleteError;
    } catch (err: any) {
        console.error("deleteAccount failed", err);
        return { ok: false, error: err.message ?? "Failed to delete account." };
    }

    // Clear the session cookies. The user no longer exists, so ignore errors.
    await supabase.auth.signOut().catch(() => {});

    return { ok: true };
}
