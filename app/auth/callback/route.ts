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
        const { error } = await supabase.auth.exchangeCodeForSession(code);

        if (!error) {
            return NextResponse.redirect(`${origin}${safeNext}`);
        }
    }

    return NextResponse.redirect(`${origin}/login?error=invalid_or_expired_link`);
}
