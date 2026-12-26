import { randomBytes } from "node:crypto"
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3"

const BUCKET = process.env.S3_UPLOAD_BUCKET || "ethioestate-uploads"

export const ALLOWED_UPLOAD_TYPES: Record<string, { ext: string; maxBytes: number }> = {
  "image/jpeg": { ext: "jpg", maxBytes: 5 * 1024 * 1024 },
  "image/png": { ext: "png", maxBytes: 5 * 1024 * 1024 },
  "image/webp": { ext: "webp", maxBytes: 5 * 1024 * 1024 },
  "application/pdf": { ext: "pdf", maxBytes: 10 * 1024 * 1024 },
  "video/mp4": { ext: "mp4", maxBytes: 60 * 1024 * 1024 },
  "video/webm": { ext: "webm", maxBytes: 60 * 1024 * 1024 },
}

const globalForS3 = globalThis as typeof globalThis & { __ethioEstateS3?: S3Client }

function s3(): S3Client {
  if (!process.env.AWS_ENDPOINT_URL_S3 || !process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
    throw new Error("Object storage is not configured.")
  }
  return (globalForS3.__ethioEstateS3 ??= new S3Client({
    region: process.env.AWS_REGION || "us-east-1",
    endpoint: process.env.AWS_ENDPOINT_URL_S3,
    forcePathStyle: true,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  }))
}

export function validateUpload(contentType: string, size: number): { ext: string } {
  const rule = ALLOWED_UPLOAD_TYPES[contentType]
  if (!rule) throw new Error("Only JPEG, PNG, WebP images, PDF documents and MP4/WebM videos are accepted.")
  if (size <= 0 || size > rule.maxBytes) {
    throw new Error(`Files must be smaller than ${Math.round(rule.maxBytes / (1024 * 1024))} MB.`)
  }
  return { ext: rule.ext }
}

export async function putUpload(input: {
  userId: string
  contentType: string
  body: Buffer
  prefix?: string
}): Promise<{ key: string; url: string; size: number; contentType: string }> {
  const { ext } = validateUpload(input.contentType, input.body.byteLength)
  const safeUser = input.userId.replace(/[^a-zA-Z0-9_-]/g, "")
  const key = `uploads/${safeUser}/${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`
  await s3().send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: input.body,
      ContentType: input.contentType,
      CacheControl: "public, max-age=31536000, immutable",
      Metadata: input.prefix ? { category: input.prefix.slice(0, 40) } : undefined,
    }),
  )
  return { key, url: `/api/uploads/${key}`, size: input.body.byteLength, contentType: input.contentType }
}

export interface UploadObject {
  body: ReadableStream<Uint8Array>
  contentType: string
  contentRange?: string
  contentLength?: number
}

export async function getUpload(key: string, range?: string): Promise<UploadObject | null> {
  if (!key.startsWith("uploads/") || key.includes("..")) return null
  try {
    const result = await s3().send(
      new GetObjectCommand({ Bucket: BUCKET, Key: key, Range: range || undefined }),
    )
    if (!result.Body) return null
    return {
      body: result.Body.transformToWebStream() as ReadableStream<Uint8Array>,
      contentType: result.ContentType || "application/octet-stream",
      contentRange: result.ContentRange,
      contentLength: result.ContentLength,
    }
  } catch {
    return null
  }
}
