import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { Hoarding } from "@/models/hoarding"
import { uploadImageBuffer } from "@/lib/cloudinary"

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

export async function GET() {
  try {
    await connectToDatabase()
    const items = await Hoarding.find({}, "name imageUrl address status location").lean()
    return NextResponse.json({ data: items })
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch hoardings" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    await connectToDatabase()

    const contentType = req.headers.get("content-type") || ""
    if (!contentType.includes("multipart/form-data")) {
      return NextResponse.json({ error: "Expected multipart/form-data" }, { status: 400 })
    }

    const form = await req.formData()

    const name = (form.get("name") as string) || undefined
    const address = (form.get("address") as string) || undefined
    const notes = (form.get("notes") as string) || undefined
    const width = form.get("width") ? Number(form.get("width")) : undefined
    const height = form.get("height") ? Number(form.get("height")) : undefined
    const price = form.get("price") ? Number(form.get("price")) : undefined
    const status = (form.get("status") as string) || undefined
    const ownerContactNumber = (form.get("ownerContactNumber") as string) || undefined
    const ownerName = (form.get("ownerName") as string) || undefined

    const coordsRaw = form.get("coordinates")
    const coordinates = parseCoordinates(coordsRaw)
    if (!coordinates) {
      return NextResponse.json({ error: "coordinates is required as [lon, lat] or 'lon,lat' string" }, { status: 400 })
    }

    const file = form.get("image") as File | null
    if (!file) {
      return NextResponse.json({ error: "image file is required" }, { status: 400 })
    }

    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      return NextResponse.json({ error: "Cloudinary env vars are missing" }, { status: 500 })
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    const uploadRes = await uploadImageBuffer(buffer)

    const doc = await Hoarding.create({
      name,
      address,
      width,
      height,
      status: status ?? "Unavailable",
      price,
      ownerContactNumber,
      ownerName,
      imageUrl: uploadRes.secure_url,
      notes,
      location: {
        type: "Point",
        coordinates,
      },
    })

    return NextResponse.json({ data: doc }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ error: "Could not create hoarding" }, { status: 500 })
  }
}
