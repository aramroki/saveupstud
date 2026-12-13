import "dotenv/config";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Service-role client for local data scripts only.
 * Never import this module from src/app or any client component.
 */
export function createAdminClient(): SupabaseClient {
  if (typeof window !== "undefined") {
    throw new Error("Admin client must never run in the browser");
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url) throw new Error("NEXT_PUBLIC_SUPABASE_URL is missing in local .env");
  if (!key) throw new Error("SUPABASE_SECRET_KEY is missing in local .env");

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
