import { createServerClient } from "@supabase/ssr";

// Admin client using the secret (service role) key. It bypasses RLS and can
// manage auth users, so only import it from server code (server actions,
// route handlers). SUPABASE_SECRET_KEY has no NEXT_PUBLIC_ prefix, so Next.js
// never ships it to the browser.
export const createAdminClient = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY");
  }

  return createServerClient(url, secretKey, {
    // No user session: never read or write cookies.
    cookies: { getAll: () => [], setAll: () => {} },
    auth: { autoRefreshToken: false, persistSession: false },
  });
};
