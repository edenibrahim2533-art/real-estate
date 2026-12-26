import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { putUpload } from "@/lib/storage"
import { createAudit } from "@/lib/data-store"
import { clientKey, rateLimit } from "@/lib/rate-limit"

export async function POST(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const limit = rateLimit(`upload:${clientKey(request)}`, 30, 10 * 60 * 1000)
  if (!limit.ok) return apiError("Too many uploads. Try again later.", 429)

  const form = await request.formData().catch(() => null)
  const file = form?.get("file")
  if (!(file instanceof File)) return apiError("Choose a file to upload.")
  const category = typeof form?.get("category") === "string" ? (form!.get("category") as string) : undefined
  const allowedCategories = ["listing", "kyc", "contract", "tour", "video", "avatar"]
  if (category && !allowedCategories.includes(category)) return apiError("Unknown upload category.")
  if (category === "video" && !file.type.startsWith("video/")) {
    return apiError("Choose an MP4 or WebM video file for video uploads.")
  }

  try {
    const uploaded = await putUpload({
      userId: auth.user.id,
      contentType: file.type,
      body: Buffer.from(await file.arrayBuffer()),
      prefix: category,
    })
    await createAudit(auth.user, "upload.created", uploaded.key, { size: uploaded.size, contentType: uploaded.contentType, category: category ?? "listing" })
    return NextResponse.json({ upload: uploaded }, { status: 201 })
  } catch (error) {
    return apiError(error instanceof Error ? error.message : "Upload failed.")
  }
}
