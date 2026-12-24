import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "id.lazisnu.gendongkulon",
  appName: "LAZISNU Gendongkulon",
  // Keep a local web bundle as a fallback/build artifact; Android loads the live Vercel site below.
  webDir: "dist",
  android: {
    allowMixedContent: false,
  },
  server: {
    // Production WebView: website updates are delivered by Vercel deployments, without rebuilding the APK.
    url: "https://lazisnugendongkulon.vercel.app",
    cleartext: false,
    androidScheme: "https",
    allowNavigation: ["lazisnugendongkulon.vercel.app"],
  },
};

export default config;
