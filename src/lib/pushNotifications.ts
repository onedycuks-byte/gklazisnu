import { Capacitor } from "@capacitor/core";
import { FirebaseMessaging } from "@capacitor-firebase/messaging";

export const LAZISNU_NOTIFICATION_TOPIC = "lazisnu-all";

export type PushSetupResult =
  | { status: "enabled" }
  | { status: "unsupported" }
  | { status: "unavailable" }
  | { status: "denied" };

export async function enablePushNotifications(): Promise<PushSetupResult> {
  if (!Capacitor.isNativePlatform()) return { status: "unsupported" };

  const availability = await FirebaseMessaging.isAvailable();
  if (!availability.isAvailable) return { status: "unavailable" };

  let permission = await FirebaseMessaging.checkPermissions();
  if (permission.receive !== "granted") {
    permission = await FirebaseMessaging.requestPermissions();
  }
  if (permission.receive !== "granted") return { status: "denied" };

  // Registration is deliberately opt-in. Android enables FID support in its manifest.
  await FirebaseMessaging.register();
  await FirebaseMessaging.subscribeToTopic({ topic: LAZISNU_NOTIFICATION_TOPIC });

  return { status: "enabled" };
}

export async function disablePushNotifications(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  await FirebaseMessaging.unsubscribeFromTopic({ topic: LAZISNU_NOTIFICATION_TOPIC });
  await FirebaseMessaging.unregister();
}
