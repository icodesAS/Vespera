import { z } from "zod";

export const FurnishingSchema = z.enum([
  "unfurnished",
  "semi-furnished",
  "furnished",
]);
export type Furnishing = z.infer<typeof FurnishingSchema>;

export const PropertyTypeSchema = z.enum([
  "apartment",
  "villa",
  "studio",
  "independent-house",
  "pg",
]);
export type PropertyType = z.infer<typeof PropertyTypeSchema>;

export const NearbySchema = z.object({
  kind: z.enum(["metro", "it-park", "school", "hospital", "market"]),
  name: z.string().max(80),
  distanceKm: z.number().min(0).max(50),
});
export type NearbyPlace = z.infer<typeof NearbySchema>;

export const PropertySchema = z.object({
  id: z.string(), // e.g. "prop-001" (seed) or "prop-<timestamp>"
  schemaVersion: z.literal(2),
  title: z.string().min(3).max(120),
  city: z.string(),
  locality: z.string(),
  address: z.string().max(200),
  rent: z.number().int().positive(), // INR per month
  deposit: z.number().int().nonnegative().optional(),
  bedrooms: z.number().int().min(0).max(10),
  bathrooms: z.number().int().min(1).max(10),
  areaSqFt: z.number().positive(),
  furnishing: FurnishingSchema,
  propertyType: PropertyTypeSchema,
  petFriendly: z.boolean(),
  amenities: z.array(z.string().max(40)).max(20),
  images: z.array(z.string()).min(1).max(10), // first one is the cover
  lat: z.number().min(-90).max(90), // approximate for demo data
  lng: z.number().min(-180).max(180),
  nearby: z.array(NearbySchema).max(8).optional(),
  availableFrom: z.string().optional(), // ISO date
  createdAt: z.string(), // ISO timestamp
});
export type Property = z.infer<typeof PropertySchema>;
