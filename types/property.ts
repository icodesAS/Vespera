import type {
  Furnishing,
  NearbyPlace,
  PropertyType,
} from "@/schemas/property";

export interface Property {
  id: string;
  title: string;
  city: string;
  rent: number;
  bedrooms: number;
  bathrooms: number;
  areaSqFt: number;
  // v2 fields (optional here so legacy v1 data/properties.ts remains valid)
  schemaVersion?: 2;
  locality?: string;
  address?: string;
  deposit?: number;
  furnishing?: Furnishing | string;
  propertyType?: PropertyType | string;
  petFriendly?: boolean;
  amenities?: string[];
  images?: string[];
  lat?: number;
  lng?: number;
  nearby?: NearbyPlace[];
  availableFrom?: string;
  createdAt?: string;
  // Optional legacy v1 fields for backward compatibility
  location?: string;
  imageUrl?: string;
  price?: number;
  rentPrice?: number;
  beds?: number;
  baths?: number;
  areaSqft?: number;
  [key: string]: unknown;
}
