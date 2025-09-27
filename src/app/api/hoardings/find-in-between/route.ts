import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Hoarding } from "@/models/hoarding";

export async function POST(req: Request) {
  try {
    await connectToDatabase();

    const { source, destination } = await req.json();

    if (!source || !destination) {
      return NextResponse.json(
        { error: "Source and destination are required" },
        { status: 400 }
      );
    }

    const [lon1, lat1] = source;
    const [lon2, lat2] = destination;

    // Calculate the midpoint
    const midLon = (lon1 + lon2) / 2;
    const midLat = (lat1 + lat2) / 2;

    const radiusInKm = 15; // 15km proximity

    const hoardings = await Hoarding.find({
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [midLon, midLat],
          },
          $maxDistance: radiusInKm * 1000, // convert km to meters
        },
      },
    });

    return NextResponse.json({ data: hoardings });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Could not fetch hoardings" },
      { status: 500 }
    );
  }
}