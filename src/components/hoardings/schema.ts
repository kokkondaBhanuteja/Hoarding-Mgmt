import { z } from "zod";

export const hoardingSchema = z.object({
  name: z.string().min(1, "Name is required").max(120),
  address: z.string().min(1, "Address is required").max(200),
  status: z.string().optional(),
  latitude: z.coerce.number().gte(-90).lte(90),
  longitude: z.coerce.number().gte(-180).lte(180),
  width: z.coerce.number().positive().optional(),
  height: z.coerce.number().positive().optional(),
  price: z.coerce.number().positive().optional(),
  ownerName: z.string().optional(),
  ownerContactNumber: z.string().optional(),
  notes: z.string().optional(),
  image: z.any().refine((files) => files?.length > 0, "Image is required."),
});

export type HoardingFormValues = z.infer<typeof hoardingSchema>;

export const updateHoardingSchema = hoardingSchema.partial();
export type UpdateHoardingFormValues = z.infer<typeof updateHoardingSchema>;