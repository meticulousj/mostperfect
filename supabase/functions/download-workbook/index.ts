import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createDownloadHandler } from "./handler.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) {
    return new Response(JSON.stringify({ error: "Downloads are temporarily unavailable." }), {
      status: 503,
      headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }
  const auth = createClient(url, anonKey, { auth: { persistSession: false } });
  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
  return createDownloadHandler({
    getUserId: async (token) => {
      const { data, error } = await auth.auth.getUser(token);
      return error ? null : data.user?.id ?? null;
    },
    hasPaidPurchase: async (userId) => {
      const { data, error } = await admin.from("purchases").select("id")
        .eq("user_id", userId).eq("status", "paid").limit(1);
      if (error) throw error;
      return (data?.length ?? 0) > 0;
    },
    readWorkbook: async (path) => {
      const { data, error } = await admin.storage.from("premium-workbooks").download(path);
      if (error || !data) throw new Error("Workbook unavailable");
      return data;
    },
  }, corsHeaders)(req);
});