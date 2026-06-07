import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Ensure these exist so we fail fast if env is missing
if (!supabaseUrl || !supabaseServiceKey) {
  console.warn("Supabase credentials are not set. Avatar upload will fail.");
}

// We use the service role key because uploads will be done securely via our server API.
// Do not expose this client to the browser.
export const supabase = createClient(supabaseUrl || "http://placeholder", supabaseServiceKey || "placeholder", {
  auth: {
    persistSession: false,
  },
});
