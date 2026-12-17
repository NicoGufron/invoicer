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

    try {
        // Inside the try: it throws when SUPABASE_SECRET_KEY is not set (e.g. missing
        // from the hosting environment), and an uncaught throw in a server action
        // replaces the whole page with "Application error".
        const admin = createAdminClient();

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
    } catch (err) {
        // Full details go to the server logs; the user gets a plain message, since
        // errors here can name server settings.
        console.error("deleteAccount failed", err);
        return { ok: false, error: "We couldn't delete your account right now. Please try again later or contact support." };
    }

    // Clear the session cookies. The user no longer exists, so ignore errors.
    await supabase.auth.signOut().catch(() => {});

    return { ok: true };
}
