import type { CapacitorConfig } from "@capacitor/cli";
export default {
  appId: "dev.gradebondhu.app",
  appName: "Grade Bondhu",
  webDir: "dist",
  loggingBehavior: "none",
  server: {
    androidScheme: "https",
    cleartext: false,
    errorPath: "webview-help.html",
  },
  android: {
    minWebViewVersion: 105,
    allowMixedContent: false,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    SystemBars: { initialViewportFitValueHint: "cover" },
    CapacitorSQLite: { androidIsEncryption: false },
  },
} satisfies CapacitorConfig;
