import { getUpload } from "@/lib/storage"
import { userFromRequest } from "@/lib/data-store"

export async function GET(request: Request, { params }: { params: Promise<{ key: string[] }> }) {
  if (!(await userFromRequest(request))) {
    // Uploaded private media (property photos, KYC, contracts) needs a session.
    return new Response("Unauthorized", { status: 401, headers: { "Cache-Control": "no-store" } })
  }
  const { key } = await params
  const path = key.join("/")
  const range = request.headers.get("range") ?? undefined
  const object = await getUpload(path, range)
  if (!object) return new Response("Not found", { status: 404 })
  const headers: Record<string, string> = {
    "Content-Type": object.contentType,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "Content-Disposition": "inline",
    "Accept-Ranges": "bytes",
  }
  if (object.contentRange) headers["Content-Range"] = object.contentRange
  if (object.contentLength !== undefined) headers["Content-Length"] = String(object.contentLength)
  return new Response(object.body, {
    status: object.contentRange ? 206 : 200,
    headers,
  })
}
