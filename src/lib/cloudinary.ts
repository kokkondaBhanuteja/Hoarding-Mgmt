import { v2 as cloudinary, type UploadApiOptions } from "cloudinary"
import { Readable } from "stream"

const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env

if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
  // Don't throw immediately to allow non-image flows to run; routes will validate as needed.
  // console.warn("[v0] Cloudinary env vars not set. Image uploads will fail.")
}

cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
})

export async function uploadImageBuffer(buffer: Buffer, options: UploadApiOptions = {}) {
  return new Promise<{
    secure_url: string
    public_id: string
  }>((resolve, reject) => {
    const upload = cloudinary.uploader.upload_stream({ folder: "hoardings", ...options }, (err, result) => {
      if (err || !result) return reject(err || new Error("Cloudinary upload failed"))
      resolve({ secure_url: result.secure_url, public_id: result.public_id })
    })

    Readable.from(buffer).pipe(upload)
  })
}

export async function deleteImage(publicId: string) {
  return cloudinary.uploader.destroy(publicId)
}

/**
 * Extract the publicId from a Cloudinary asset URL when folder is 'hoardings'
 * Example: https://res.cloudinary.com/<cloud>/image/upload/v123/hoardings/abc123.jpg -> hoardings/abc123
 */
export function extractPublicIdFromUrl(url: string): string | null {
  try {
    const parts = url.split("/")
    const maybeFile = parts.pop() // abc123.jpg
    const folder = parts.pop() // hoardings
    if (!maybeFile || !folder) return null
    const base = maybeFile.split(".")[0] // abc123
    return `${folder}/${base}`
  } catch {
    return null
  }
}
