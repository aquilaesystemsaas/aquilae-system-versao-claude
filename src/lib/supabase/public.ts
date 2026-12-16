import { createClient } from "@supabase/supabase-js";

/** Cliente anônimo, sem sessão/cookies: usado nas páginas públicas dos sites (permite cache). */
export function createPublicClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
