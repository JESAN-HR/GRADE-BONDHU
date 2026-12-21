import type { CapacitorConfig } from "@capacitor/cli";
export default {
  appId: "dev.gradebondhu.app",
  appName: "Grade Bondhu",
  webDir: "dist",
  loggingBehavior: "none",
  server: { androidScheme: "https", cleartext: false },
  android: { allowMixedContent: false, webContentsDebuggingEnabled: false },
  plugins: { CapacitorSQLite: { androidIsEncryption: false } },
} satisfies CapacitorConfig;
