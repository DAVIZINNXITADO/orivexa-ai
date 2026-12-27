import { createClient } from "@supabase/supabase-js";

// These are publishable Supabase values. No service-role key is used in the browser.
const supabaseUrl = "https://fihgpapmdlyhuokmfrez.supabase.co";
const supabasePublishableKey = "sb_publishable_7ViQoU8Kw6J7WzDtClOcLg_3aF_xgmM";

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
