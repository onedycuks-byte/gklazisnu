import { Capacitor } from "@capacitor/core";
import { FirebaseMessaging } from "@capacitor-firebase/messaging";
import { supabase } from "@/integrations/supabase/client";

export type PushSetupResult =
  | { status: "enabled" }
  | { status: "unsupported" }
  | { status: "unavailable" }
  | { status: "denied" }
  | { status: "needs-auth" };

async function syncDeviceToken(action: "register" | "disable", token: string) {
  const { data, error } = await supabase.functions.invoke("register-push-device", {
    body: { action, token },
  });
  if (error || data?.error || !data?.success) {
    throw new Error(data?.error || error?.message || "Gagal menyimpan token perangkat");
  }
}

export async function enablePushNotifications(): Promise<PushSetupResult> {
  if (!Capacitor.isNativePlatform()) return { status: "unsupported" };

  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) return { status: "needs-auth" };

  const availability = await FirebaseMessaging.isAvailable();
  if (!availability.isAvailable) return { status: "unavailable" };

  let permission = await FirebaseMessaging.checkPermissions();
  if (permission.receive !== "granted") {
    permission = await FirebaseMessaging.requestPermissions();
  }
  if (permission.receive !== "granted") return { status: "denied" };

  await FirebaseMessaging.register();
  const { token } = await FirebaseMessaging.getToken();
  if (!token) throw new Error("Firebase tidak mengembalikan token perangkat");

  // Retire any previous all-users topic subscription from older app versions.
  try {
    await FirebaseMessaging.unsubscribeFromTopic({ topic: "lazisnu-all" });
  } catch {
    // A device that was never subscribed can safely continue.
  }
  await syncDeviceToken("register", token);
  return { status: "enabled" };
}

export async function syncCurrentPushToken(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  // Do not silently re-register a device after the user has opted out.
  // Explicit activation goes through enablePushNotifications().
  if (localStorage.getItem("lazisnu-push-enabled") !== "true") return;

  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) return;
  const { token } = await FirebaseMessaging.getToken();
  if (token) await syncDeviceToken("register", token);
}

export async function disablePushNotifications(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  const { data: sessionData } = await supabase.auth.getSession();
  if (sessionData.session) {
    try {
      const { token } = await FirebaseMessaging.getToken();
      if (token) await syncDeviceToken("disable", token);
    } finally {
      await FirebaseMessaging.unregister();
    }
  } else {
    await FirebaseMessaging.unregister();
  }
}
