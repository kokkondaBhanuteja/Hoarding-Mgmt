export type Coordinates = [number, number]

export type HoardingListItem = {
  _id: string
  name?: string
  address?: string
  status?: string
  imageUrl?: string
  location: {
    type: "Point"
    coordinates: Coordinates
  }
}

export type Hoarding = HoardingListItem & {
  width?: number
  height?: number
  price?: number
  ownerContactNumber?: string
  ownerName?: string
  notes?: string
  createdAt: string
  updatedAt: string
}
