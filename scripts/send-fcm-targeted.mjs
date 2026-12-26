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
const dedupeKey = process.env.FCM_DEDUPE_KEY || `github:${process.env.GITHUB_RUN_ID || Date.now()}`;
const title = process.env.FCM_TITLE?.trim();
const body = process.env.FCM_BODY?.trim();
const route = process.env.FCM_ROUTE || "/";

if (!title || !body) throw new Error("FCM_TITLE dan FCM_BODY wajib diisi.");
if (!route.startsWith("/") || route.startsWith("//")) throw new Error("FCM_ROUTE harus berupa rute internal aplikasi.");
if (roles.length === 0 && requestedUserIds.length === 0) {
  throw new Error("Isi TARGET_ROLES atau TARGET_USER_IDS. Pengiriman massal tanpa sasaran tidak diizinkan.");
}
if (roles.some((role) => !allowedRoles.has(role))) throw new Error("TARGET_ROLES berisi peran yang tidak dikenal.");
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
if (requestedUserIds.some((id) => !uuidPattern.test(id))) throw new Error("TARGET_USER_IDS harus berisi UUID akun yang valid.");
if (dedupeKey.length > 200) throw new Error("FCM_DEDUPE_KEY terlalu panjang.");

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

const { data: campaign, error: campaignError } = await supabase
  .from("push_notification_campaigns")
  .insert({
    dedupe_key: dedupeKey,
    title,
    body,
    route,
    target_roles: roles,
    target_user_ids: requestedUserIds,
    status: "processing",
  })
  .select("id")
  .single();

if (campaignError?.code === "23505") {
  console.log(`Duplicate campaign ignored (dedupe key: ${dedupeKey}).`);
  process.exit(0);
}
if (campaignError || !campaign) throw campaignError || new Error("Campaign log could not be created");

async function finishCampaign(values) {
  const { error } = await supabase.from("push_notification_campaigns")
    .update({ ...values, status: "completed", finished_at: new Date().toISOString() })
    .eq("id", campaign.id);
  if (error) throw error;
}

const targetIds = new Set(requestedUserIds);
if (roles.length) {
  const { data, error } = await supabase.from("user_roles").select("user_id").in("role", roles);
  if (error) throw error;
  for (const row of data || []) targetIds.add(row.user_id);
}
if (targetIds.size === 0) {
  console.log("Tidak ada akun yang cocok dengan sasaran. Tidak ada notifikasi dikirim.");
  await finishCampaign({ targeted_users: 0, active_devices: 0, accepted_by_fcm: 0, failed_by_fcm: 0 });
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
  await finishCampaign({ targeted_users: 0, active_devices: 0, accepted_by_fcm: 0, failed_by_fcm: 0 });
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
  await finishCampaign({ targeted_users: enabledIds.length, active_devices: 0, accepted_by_fcm: 0, failed_by_fcm: 0 });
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

await finishCampaign({
  targeted_users: enabledIds.length,
  active_devices: devices.length,
  accepted_by_fcm: sent,
  failed_by_fcm: failed,
});
console.log(JSON.stringify({
  campaignId: campaign.id,
  dedupeKey,
  targetedUsers: enabledIds.length,
  activeDevices: devices.length,
  acceptedByFcm: sent,
  failedByFcm: failed,
  deactivatedInvalidTokens: invalidDeviceIds.length,
}));
