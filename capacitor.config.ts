import type { CapacitorConfig } from "@capacitor/cli"

/**
 * The marketplace is a server-rendered Next.js app (API routes + Postgres), so the
 * native shells load the hosted web app instead of a static bundle. Point
 * CAPACITOR_SERVER_URL at the deployment every shell should open.
 */
const serverUrl = process.env.CAPACITOR_SERVER_URL ?? "https://ethioestate.vercel.app"

const config: CapacitorConfig = {
  appId: "et.ethioestate.app",
  appName: "EthioEstate",
  webDir: "public",
  server: {
    url: serverUrl,
    androidScheme: "https",
    iosScheme: "https",
    allowNavigation: [serverUrl.replace(/^https?:\/\//, "")],
  },
  ios: {
    contentInset: "automatic",
    backgroundColor: "#0e3b2c",
  },
  android: {
    backgroundColor: "#0e3b2c",
    allowMixedContent: false,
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
