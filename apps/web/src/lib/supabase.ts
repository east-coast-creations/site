import { createClient } from "@supabase/supabase-js";

// Fallbacks let `next build` prerender client components without env vars;
// real values are required at runtime (see .env.example / docs/setup.md).
// Use `||` (not `??`) so CI-provided empty strings also fall back to the
// placeholder instead of throwing "supabaseUrl is required".
const url =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "public-anon-key";

export const supabase = createClient(url, anonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export const supabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

/** Base URL for the functions gateway (create-checkout, notify-lead). */
export const functionsUrl = `${url}/functions/v1`;
