import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405, headers: corsHeaders });
  }

  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return Response.json({ error: "Sesi login diperlukan" }, { status: 401, headers: corsHeaders });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      return Response.json({ error: "Konfigurasi server belum lengkap" }, { status: 500, headers: corsHeaders });
    }

    const authClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: { user }, error: userError } = await authClient.auth.getUser();
    if (userError || !user) {
      return Response.json({ error: "Sesi login tidak valid" }, { status: 401, headers: corsHeaders });
    }

    const { action, token } = await req.json();
    if (typeof action !== "string" || !["register", "disable"].includes(action)) {
      return Response.json({ error: "Aksi tidak valid" }, { status: 400, headers: corsHeaders });
    }
    if (typeof token !== "string" || token.length < 20 || token.length > 4096) {
      return Response.json({ error: "Token perangkat tidak valid" }, { status: 400, headers: corsHeaders });
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    if (action === "register") {
      const { error: deviceError } = await admin.from("push_devices").upsert({
        user_id: user.id,
        fcm_token: token,
        platform: "android",
        is_active: true,
        last_seen_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }, { onConflict: "fcm_token" });
      if (deviceError) throw deviceError;

      const { error: preferenceError } = await admin.from("user_notification_preferences").upsert({
        user_id: user.id,
        push_enabled: true,
        updated_at: new Date().toISOString(),
      }, { onConflict: "user_id" });
      if (preferenceError) throw preferenceError;
    } else {
      const { error: deviceError } = await admin.from("push_devices")
        .update({ is_active: false, updated_at: new Date().toISOString() })
        .eq("user_id", user.id)
        .eq("fcm_token", token);
      if (deviceError) throw deviceError;

      const { error: preferenceError } = await admin.from("user_notification_preferences").upsert({
        user_id: user.id,
        push_enabled: false,
        updated_at: new Date().toISOString(),
      }, { onConflict: "user_id" });
      if (preferenceError) throw preferenceError;
    }

    return Response.json({ success: true }, { headers: corsHeaders });
  } catch (error) {
    console.error("register-push-device failed:", error);
    return Response.json({ error: "Gagal menyimpan pengaturan notifikasi" }, { status: 500, headers: corsHeaders });
  }
});
