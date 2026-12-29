import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { assertNoPublicSecrets } from "@/lib/security/env";

export function getAnonClient(): SupabaseClient | null {
  assertNoPublicSecrets();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
