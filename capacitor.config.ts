import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "id.lazisnu.gendongkulon",
  appName: "LAZISNU Gendongkulon",
  // Keep a local web bundle as a fallback/build artifact; Android loads the live site below.
  webDir: "dist",
  android: {
    allowMixedContent: false,
  },
  server: {
    // Production WebView: UI updates are delivered by publishing the website, without rebuilding the APK.
    url: "https://gklazisnu.lovable.app",
    cleartext: false,
    androidScheme: "https",
    allowNavigation: ["gklazisnu.lovable.app"],
  },
};

export default config;
