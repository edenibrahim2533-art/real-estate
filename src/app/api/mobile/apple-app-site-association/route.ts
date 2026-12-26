import { NextResponse } from "next/server"

/**
 * Served at /.well-known/apple-app-site-association so iOS Universal Links
 * (https://<host>/properties/123) open the native app instead of Safari.
 */
export function GET() {
  const teamId = process.env.APPLE_TEAM_ID
  const bundleId = process.env.APPLE_BUNDLE_ID ?? "et.ethioestate.app"

  if (!teamId) {
    return NextResponse.json({ error: "Universal Links are not configured." }, { status: 404 })
  }

  return NextResponse.json(
    {
      applinks: {
        details: [
          {
            appIDs: [`${teamId}.${bundleId}`],
            components: [{ "/": "/*" }],
          },
        ],
      },
    },
    { headers: { "Content-Type": "application/json" } },
  )
}
