import mongoose from "mongoose"

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  throw new Error("MONGODB_URI is not set. Add it in your project Environment Variables.")
}

// Maintain a cached connection across hot reloads
let cached = (global as any)._mongooseCached as {
  conn: typeof mongoose | null
  promise: Promise<typeof mongoose> | null
}

if (!cached) {
  cached = (global as any)._mongooseCached = { conn: null, promise: null }
}

export async function connectToDatabase() {
  if (cached.conn) return cached.conn

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI!, {
        // modern mongoose uses defaults that are fine in serverless environments
      })
      .then((m) => m)
  }

  cached.conn = await cached.promise
  return cached.conn
}
