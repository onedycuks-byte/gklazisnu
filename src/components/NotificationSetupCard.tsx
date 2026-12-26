import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Capacitor } from "@capacitor/core";
import { FirebaseMessaging } from "@capacitor-firebase/messaging";
import { LocalNotifications } from "@capacitor/local-notifications";
import { Bell, BellRing, BellOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  disablePushNotifications,
  enablePushNotifications,
  syncCurrentPushToken,
} from "@/lib/pushNotifications";

const PUSH_NOTIFICATIONS_CONFIGURED =
  import.meta.env.VITE_FIREBASE_PUSH_ENABLED === "true";
const PUSH_ENABLED_KEY = "lazisnu-push-enabled";
const PUSH_PROMPTED_KEY = "lazisnu-push-permission-prompted";

export function NotificationSetupCard() {
  const [isEnabled, setIsEnabled] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    setIsEnabled(localStorage.getItem(PUSH_ENABLED_KEY) === "true");
  }, [user]);

  // On the first app launch, request Android notification permission automatically.
  // Android still requires the user to approve the system permission dialog.
  useEffect(() => {
    if (!PUSH_NOTIFICATIONS_CONFIGURED || !Capacitor.isNativePlatform() || !user) return;
    const promptedKey = `${PUSH_PROMPTED_KEY}:${user.id}`;
    if (
      localStorage.getItem(PUSH_ENABLED_KEY) === "true" ||
      localStorage.getItem(promptedKey) === "true"
    ) return;

    localStorage.setItem(promptedKey, "true");
    let active = true;
    setIsBusy(true);

    enablePushNotifications()
      .then((result) => {
        if (!active) return;
        if (result.status === "enabled") {
          localStorage.setItem(PUSH_ENABLED_KEY, "true");
          setIsEnabled(true);
          toast.success("Notifikasi LAZISNU aktif. Anda akan menerima pemberitahuan meski aplikasi ditutup.");
        } else if (result.status === "needs-auth") {
          toast.error("Silakan login terlebih dahulu agar notifikasi dapat dikaitkan dengan akun Anda.");
        } else if (result.status === "denied") {
          toast.error("Izin notifikasi belum disetujui. Anda dapat mengaktifkannya melalui pengaturan Android.");
        } else if (result.status === "unavailable") {
          toast.error("Layanan Google Play belum tersedia di perangkat ini.");
        }
      })
      .catch((error) => {
        console.error("Automatic push notification setup failed:", error);
        if (active) toast.error("Notifikasi belum berhasil disiapkan. Silakan coba tombol Aktifkan.");
      })
      .finally(() => {
        if (active) setIsBusy(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    if (!PUSH_NOTIFICATIONS_CONFIGURED || !Capacitor.isNativePlatform() || !user) return;

    let active = true;
    let actionListener: { remove: () => Promise<void> } | undefined;
    let tokenListener: { remove: () => Promise<void> } | undefined;
    let foregroundListener: { remove: () => Promise<void> } | undefined;
    let localActionListener: { remove: () => Promise<void> } | undefined;

    // Re-check the current FCM token on app launch/resume. Firebase Installation ID
    // mode can suppress tokenReceived events, so this also covers token rotation.
    const handleVisibilityChange = () => {
      if (active && document.visibilityState === "visible") {
        void syncCurrentPushToken().catch((error) => {
          console.error("FCM token resume sync failed:", error);
        });
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    void syncCurrentPushToken().catch((error) => {
      console.error("Initial FCM token sync failed:", error);
    });

    // Use the same Android "default" channel as FCM background notifications.
    // This keeps foreground and background notifications under one user-controlled sound setting.
    FirebaseMessaging.addListener("notificationReceived", ({ notification }) => {
      if (!active || !notification?.body) return;
      const rawData = notification.data;
      const route = rawData && typeof rawData === "object" && "route" in rawData
        ? String((rawData as { route: unknown }).route)
        : "/";
      const safeRoute = route.startsWith("/") && !route.startsWith("//") ? route : "/";
      void LocalNotifications.schedule({
        notifications: [{
          id: Math.max(1, Date.now() % 2147483647),
          title: notification.title || "Notifikasi LAZISNU",
          body: notification.body,
          channelId: "default",
          schedule: { at: new Date(Date.now() + 250) },
          extra: { route: safeRoute },
          autoCancel: true,
        }],
      }).catch((error) => {
        console.error("Could not show foreground push notification:", error);
      });
    }).then((handle) => {
      foregroundListener = handle;
    }).catch((error) => {
      console.error("Could not listen for foreground push notifications:", error);
    });

    LocalNotifications.addListener("localNotificationActionPerformed", ({ notification }) => {
      if (!active) return;
      const extra = notification.extra;
      const route = extra && typeof extra === "object" && "route" in extra
        ? String((extra as { route: unknown }).route)
        : "/";
      if (route.startsWith("/") && !route.startsWith("//")) {
        window.location.assign(route);
      }
    }).then((handle) => {
      localActionListener = handle;
    }).catch((error) => {
      console.error("Could not listen for local notification actions:", error);
    });

    FirebaseMessaging.addListener("tokenReceived", () => {
      if (active) {
        void syncCurrentPushToken().catch((error) => {
          console.error("FCM token refresh sync failed:", error);
        });
      }
    }).then((handle) => {
      tokenListener = handle;
    }).catch(() => undefined);

    FirebaseMessaging.addListener("notificationActionPerformed", ({ notification }) => {
      if (!active) return;
      const data = notification.data;
      const route =
        data && typeof data === "object" && "route" in data
          ? String((data as { route: unknown }).route)
          : notification.link;

      if (route && route.startsWith("/") && !route.startsWith("//")) {
        window.location.assign(route);
      }
    })
      .then((handle) => {
        actionListener = handle;
      })
      .catch(() => {
        // Firebase is optional until the project credentials are configured.
      });

    return () => {
      active = false;
      void actionListener?.remove();
      void tokenListener?.remove();
      void foregroundListener?.remove();
      void localActionListener?.remove();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [user?.id]);

  if (!Capacitor.isNativePlatform()) return null;

  const handleEnable = async () => {
    setIsBusy(true);
    try {
      const result = await enablePushNotifications();
      if (result.status === "enabled") {
        localStorage.setItem(PUSH_ENABLED_KEY, "true");
        localStorage.setItem(`${PUSH_PROMPTED_KEY}:${user?.id || "unknown"}`, "true");
        setIsEnabled(true);
        toast.success("Notifikasi LAZISNU berhasil diaktifkan.");
      } else if (result.status === "needs-auth") {
        toast.error("Silakan login terlebih dahulu agar notifikasi dapat dikaitkan dengan akun Anda.");
      } else if (result.status === "denied") {
        toast.error("Izin notifikasi belum diberikan. Aktifkan melalui pengaturan aplikasi Android.");
      } else if (result.status === "unavailable") {
        toast.error("Layanan Google Play belum tersedia di perangkat ini.");
      } else {
        toast.error("Notifikasi hanya tersedia di aplikasi Android.");
      }
    } catch (error) {
      console.error("Push notification setup failed:", error);
      toast.error("Notifikasi belum dapat diaktifkan. Konfigurasi Firebase belum lengkap.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleDisable = async () => {
    setIsBusy(true);
    try {
      await disablePushNotifications();
      localStorage.removeItem(PUSH_ENABLED_KEY);
      setIsEnabled(false);
      toast.success("Notifikasi berhasil dinonaktifkan.");
    } catch (error) {
      console.error("Push notification opt-out failed:", error);
      toast.error("Belum berhasil menonaktifkan notifikasi. Coba lagi.");
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <section className="mx-auto mt-5 w-full max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 rounded-2xl border border-primary/15 bg-card p-4 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            {isEnabled ? <BellRing className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-foreground">Notifikasi LAZISNU</h2>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              {isEnabled
                ? "Notifikasi aktif di perangkat ini, termasuk saat aplikasi tidak sedang dibuka."
                : PUSH_NOTIFICATIONS_CONFIGURED
                  ? "Izin notifikasi diminta otomatis saat pertama kali aplikasi dibuka. Anda juga dapat mengaktifkannya di sini."
                  : "Fitur sedang disiapkan. Notifikasi akan tersedia setelah Firebase dikonfigurasi."}
            </p>
          </div>
        </div>
        {isEnabled ? (
          <Button variant="outline" size="sm" className="shrink-0 gap-2" onClick={handleDisable} disabled={isBusy}>
            {isBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <BellOff className="h-4 w-4" />}
            Matikan
          </Button>
        ) : (
          <Button size="sm" className="shrink-0 gap-2" onClick={handleEnable} disabled={isBusy || !PUSH_NOTIFICATIONS_CONFIGURED}>
            {isBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bell className="h-4 w-4" />}
            {PUSH_NOTIFICATIONS_CONFIGURED ? "Aktifkan" : "Menunggu Firebase"}
          </Button>
        )}
      </div>
    </section>
  );
}
