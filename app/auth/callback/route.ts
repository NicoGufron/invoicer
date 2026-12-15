import { createClient } from "@/lib/server";
import { NextResponse, type NextRequest } from "next/server";

// Supabase email links (password reset, email confirmation, ...) land here with ?code=...
// We exchange that one-time code for a session (stored in cookies), then redirect.
export async function GET(request: NextRequest) {
    const { searchParams, origin } = new URL(request.url);
    const code = searchParams.get("code");
    const next = searchParams.get("next") ?? "/dashboard/home";

    // Only allow relative redirects to avoid open-redirects.
    const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard/home";

    if (code) {
        const supabase = await createClient();
        const { data, error } = await supabase.auth.exchangeCodeForSession(code);

        if (!error) {
            // First OAuth sign-in (e.g. GitHub): the provider gives full_name/name/user_name,
            // but the app reads the same profile details that email sign-up saves.
            const meta = data.user?.user_metadata ?? {};
            if (data.user && !meta.fullName) {
                await supabase.auth.updateUser({
                    data: {
                        fullName: meta.full_name ?? meta.name ?? meta.user_name ?? "",
                        phoneNumber: meta.phoneNumber ?? "",
                        profileSetup: meta.profileSetup ?? false,
                        companySetup: meta.companySetup ?? false,
                    },
                });
            }

            return NextResponse.redirect(`${origin}${safeNext}`);
        }
    }

    return NextResponse.redirect(`${origin}/login?error=invalid_or_expired_link`);
}
