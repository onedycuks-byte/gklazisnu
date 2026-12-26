import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";
import { createClient } from "@supabase/supabase-js";

function parseList(value) {
  return (value || "").split(",").map((item) => item.trim()).filter(Boolean);
}

const allowedRoles = new Set([
  "admin", "ketua", "bendahara", "sekretaris", "dokumentasi", "koordinator", "penyaluran",
]);
const roles = parseList(process.env.TARGET_ROLES);
const requestedUserIds = parseList(process.env.TARGET_USER_IDS);
const title = process.env.FCM_TITLE?.trim();
const body = process.env.FCM_BODY?.trim();
const route = process.env.FCM_ROUTE || "/";

if (!title || !body) throw new Error("FCM_TITLE dan FCM_BODY wajib diisi.");
if (!route.startsWith("/") || route.startsWith("//")) throw new Error("FCM_ROUTE harus berupa rute internal aplikasi.");
if (roles.length === 0 && requestedUserIds.length === 0) {
  throw new Error("Isi TARGET_ROLES atau TARGET_USER_IDS. Pengiriman massal tanpa sasaran tidak diizinkan.");
}
if (roles.some((role) => !allowedRoles.has(role))) throw new Error("TARGET_ROLES berisi peran yang tidak dikenal.");

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("GitHub Actions membutuhkan SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY.");
}

let serviceAccount;
try {
  serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON || "");
} catch {
  throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON bukan JSON yang valid.");
}
if (!serviceAccount.project_id || !serviceAccount.client_email || !serviceAccount.private_key) {
  throw new Error("Firebase service account tidak lengkap.");
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const app = getApps()[0] ?? initializeApp({ credential: cert(serviceAccount) });
const messaging = getMessaging(app);

const targetIds = new Set(requestedUserIds);
if (roles.length) {
  const { data, error } = await supabase.from("user_roles").select("user_id").in("role", roles);
  if (error) throw error;
  for (const row of data || []) targetIds.add(row.user_id);
}
if (targetIds.size === 0) {
  console.log("Tidak ada akun yang cocok dengan sasaran. Tidak ada notifikasi dikirim.");
  process.exit(0);
}

const ids = [...targetIds];
const { data: preferences, error: preferencesError } = await supabase
  .from("user_notification_preferences")
  .select("user_id, push_enabled")
  .in("user_id", ids);
if (preferencesError) throw preferencesError;
const enabledUsers = new Set((preferences || []).filter((item) => item.push_enabled).map((item) => item.user_id));
const enabledIds = ids.filter((id) => enabledUsers.has(id));
if (enabledIds.length === 0) {
  console.log("Semua sasaran belum mengaktifkan notifikasi. Tidak ada notifikasi dikirim.");
  process.exit(0);
}

const { data: devices, error: devicesError } = await supabase
  .from("push_devices")
  .select("id, user_id, fcm_token")
  .eq("is_active", true)
  .in("user_id", enabledIds);
if (devicesError) throw devicesError;
if (!devices?.length) {
  console.log("Tidak ditemukan perangkat aktif untuk sasaran yang dipilih.");
  process.exit(0);
}

let sent = 0;
let failed = 0;
const invalidDeviceIds = [];
for (let offset = 0; offset < devices.length; offset += 500) {
  const batch = devices.slice(offset, offset + 500);
  const response = await messaging.sendEachForMulticast({
    tokens: batch.map((device) => device.fcm_token),
    notification: { title, body },
    data: { route },
    android: {
      priority: "high",
      notification: { channelId: "default", sound: "default" },
    },
  });
  sent += response.successCount;
  failed += response.failureCount;
  response.responses.forEach((item, index) => {
    const code = item.error?.code;
    if (code === "messaging/registration-token-not-registered" || code === "messaging/invalid-registration-token") {
      invalidDeviceIds.push(batch[index].id);
    }
  });
}

if (invalidDeviceIds.length) {
  const { error } = await supabase.from("push_devices")
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .in("id", invalidDeviceIds);
  if (error) throw error;
}

console.log(JSON.stringify({
  targetedUsers: enabledIds.length,
  activeDevices: devices.length,
  acceptedByFcm: sent,
  failedByFcm: failed,
  deactivatedInvalidTokens: invalidDeviceIds.length,
}));
