import { NextResponse } from "next/server"

/**
 * Served at /.well-known/assetlinks.json so Android App Links
 * (https://<host>/properties/123) open the installed app instead of Chrome.
 */
export function GET() {
  const fingerprints = (process.env.ANDROID_SHA256_CERT_FINGERPRINTS ?? "")
    .split(",")
    .map((value) => value.trim().toUpperCase())
    .filter(Boolean)
  const packageName = process.env.ANDROID_PACKAGE_NAME ?? "et.ethioestate.app"

  if (fingerprints.length === 0) {
    return NextResponse.json({ error: "Android App Links are not configured." }, { status: 404 })
  }

  return NextResponse.json(
    [
      {
        relation: ["delegate_permission/common.handle_all_urls"],
        target: {
          namespace: "android_app",
          package_name: packageName,
          sha256_cert_fingerprints: fingerprints,
        },
      },
    ],
    { headers: { "Content-Type": "application/json" } },
  )
}
