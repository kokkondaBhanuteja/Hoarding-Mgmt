import { Schema, model, models, type Document } from "mongoose"

export enum GeoJsonType {
  Point = "Point",
}

export interface Location {
  type: GeoJsonType
  coordinates: number[] // [longitude, latitude]
}

export interface HoardingDocument extends Document {
  name?: string
  address?: string
  location: Location
  width?: number
  height?: number
  status?: string
  price?: number
  ownerContactNumber?: string
  ownerName?: string
  imageUrl?: string
  notes?: string
  createdAt: Date
  updatedAt: Date
}

const LocationSchema = new Schema<Location>(
  {
    type: { type: String, enum: Object.values(GeoJsonType), default: GeoJsonType.Point, required: true },
    coordinates: { type: [Number], required: true }, // [lon, lat]
  },
  { _id: false },
)

const HoardingSchema = new Schema<HoardingDocument>(
  {
    name: { type: String },
    address: { type: String },
    location: { type: LocationSchema, required: true },
    width: { type: Number },
    height: { type: Number },
    status: { type: String, default: "Unavailable" },
    price: { type: Number },
    ownerContactNumber: { type: String },
    ownerName: { type: String },
    imageUrl: { type: String },
    notes: { type: String },
  },
  { timestamps: true },
)

// 2dsphere index for geospatial queries (near)
HoardingSchema.index({ location: "2dsphere" })

export const Hoarding = models.Hoarding || model<HoardingDocument>("Hoarding", HoardingSchema)
