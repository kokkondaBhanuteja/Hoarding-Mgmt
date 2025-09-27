import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { Hoarding } from "@/models/hoarding"
import { deleteImage, extractPublicIdFromUrl, uploadImageBuffer } from "@/lib/cloudinary"

function parseCoordinates(value: unknown): [number, number] | null {
  if (Array.isArray(value) && value.length === 2) {
    const [a, b] = value
    const lon = Number(a)
    const lat = Number(b)
    if (!Number.isNaN(lon) && !Number.isNaN(lat)) return [lon, lat]
  }
  if (typeof value === "string") {
    const arr = value.split(",").map((v) => Number(v.trim()))
    if (arr.length === 2 && arr.every((n) => !Number.isNaN(n))) return [arr[0], arr[1]]
  }
  return null
}

type Params = { params: { id: string } }

export async function PATCH(req: Request, { params }: Params) {
  const { id } = params
  try {
    await connectToDatabase()

    const contentType = req.headers.get("content-type") || ""
    if (!contentType.includes("multipart/form-data")) {
      return NextResponse.json({ error: "Expected multipart/form-data" }, { status: 400 })
    }

    const form = await req.formData()

    const payload: any = {}
    const maybe = (k: string, v: FormDataEntryValue | null) => {
      if (v !== null && v !== undefined && v !== "") payload[k] = v
    }

    maybe("name", form.get("name") as string | null)
    maybe("address", form.get("address") as string | null)
    maybe("notes", form.get("notes") as string | null)
    if (form.get("width")) payload.width = Number(form.get("width"))
    if (form.get("height")) payload.height = Number(form.get("height"))
    if (form.get("price")) payload.price = Number(form.get("price"))
    maybe("status", form.get("status") as string | null)
    maybe("ownerContactNumber", form.get("ownerContactNumber") as string | null)
    maybe("ownerName", form.get("ownerName") as string | null)

    const coordsRaw = form.get("coordinates")
    const parsed = coordsRaw ? parseCoordinates(coordsRaw) : null
    if (parsed) {
      payload.location = { type: "Point", coordinates: parsed }
    }

    const current = await Hoarding.findById(id)
    if (!current) {
      return NextResponse.json({ error: `Hoarding ${id} not found` }, { status: 404 })
    }

    const newImage = form.get("image") as File | null
    if (newImage) {
      if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
        return NextResponse.json({ error: "Cloudinary env vars are missing" }, { status: 500 })
      }

      // delete old image if present
      if (current.imageUrl) {
        const pid = extractPublicIdFromUrl(current.imageUrl)
        if (pid) {
          await deleteImage(pid)
        }
      }

      const arrayBuffer = await newImage.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)
      const uploaded = await uploadImageBuffer(buffer)
      payload.imageUrl = uploaded.secure_url
    }

    const updated = await Hoarding.findByIdAndUpdate(id, payload, { new: true })
    if (!updated) {
      return NextResponse.json({ error: `Hoarding ${id} not found during update` }, { status: 404 })
    }

    return NextResponse.json({ data: updated })
  } catch (err: any) {
    return NextResponse.json({ error: "Could not update hoarding" }, { status: 500 })
  }
}
