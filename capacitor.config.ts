import type { CapacitorConfig } from "@capacitor/cli"

/**
 * The marketplace is a server-rendered Next.js app (API routes + Postgres), so the
 * native shells load the hosted web app instead of a static bundle. Point
 * CAPACITOR_SERVER_URL at the deployment every shell should open.
 *
 * For a local QA build against an emulator, also set CAPACITOR_CLEARTEXT=true.
 * Never use cleartext for a store release.
 */
const serverUrl = process.env.CAPACITOR_SERVER_URL ?? "https://ethioestate.vercel.app"
const cleartext = process.env.CAPACITOR_CLEARTEXT === "true"

const config: CapacitorConfig = {
  appId: "et.ethioestate.app",
  appName: "EthioEstate",
  webDir: "public",
  server: {
    url: serverUrl,
    androidScheme: "https",
    iosScheme: "https",
    cleartext,
    allowNavigation: [serverUrl.replace(/^https?:\/\//, "")],
  },
  ios: {
    contentInset: "automatic",
    backgroundColor: "#0e3b2c",
  },
  android: {
    backgroundColor: "#0e3b2c",
    allowMixedContent: cleartext,
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: true,
      launchShowDuration: 600,
      backgroundColor: "#0e3b2c",
      showSpinner: false,
    },
    Keyboard: {
      resize: "native",
      resizeOnFullScreen: true,
    },
  },
}

export default config
