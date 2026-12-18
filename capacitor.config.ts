import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "kz.saveupstud.app",
  appName: "SaveUpStud",
  webDir: "public",
  server: {
    url: "https://saveupstud.vercel.app",
    cleartext: false,
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
