import {
  FurnishingSchema,
  PropertySchema,
  PropertyTypeSchema,
  type Furnishing,
  type Property,
  type PropertyType,
} from "@/schemas/property";

const CITY_CENTER_FALLBACK: Record<string, { lat: number; lng: number }> = {
  pune: { lat: 18.5204, lng: 73.8567 },
  bengaluru: { lat: 12.9716, lng: 77.5946 },
  bangalore: { lat: 12.9716, lng: 77.5946 },
  hyderabad: { lat: 17.385, lng: 78.4867 },
  mumbai: { lat: 19.076, lng: 72.8777 },
  gurugram: { lat: 28.4595, lng: 77.0266 },
  gurgaon: { lat: 28.4595, lng: 77.0266 },
  delhi: { lat: 28.6139, lng: 77.209 },
  noida: { lat: 28.5355, lng: 77.391 },
  kolkata: { lat: 22.5726, lng: 88.3639 },
  ahmedabad: { lat: 23.0225, lng: 72.5714 },
  chandigarh: { lat: 30.7333, lng: 76.7794 },
  jaipur: { lat: 26.9124, lng: 75.7873 },
  nagpur: { lat: 21.1458, lng: 79.0882 },
  kochi: { lat: 9.9312, lng: 76.2673 },
};

function toFiniteNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

function toInt(value: unknown): number | undefined {
  const num = toFiniteNumber(value);
  return num !== undefined ? Math.round(num) : undefined;
}

function toIsoString(value: unknown): string {
  if (typeof value === "string" && value.trim().length > 0) {
    return value;
  }
  if (value && typeof value === "object") {
    const maybeTimestamp = value as {
      toDate?: () => Date;
      seconds?: number;
    };
    if (typeof maybeTimestamp.toDate === "function") {
      try {
        return maybeTimestamp.toDate().toISOString();
      } catch {
        // fall through to default
      }
    }
    if (typeof maybeTimestamp.seconds === "number") {
      return new Date(maybeTimestamp.seconds * 1000).toISOString();
    }
  }
  return new Date().toISOString();
}

function normalizeFurnishing(value: unknown): Furnishing {
  if (typeof value === "string") {
    const lower = value.trim().toLowerCase();
    const parsed = FurnishingSchema.safeParse(lower);
    if (parsed.success) return parsed.data;
    if (lower.includes("semi")) return "semi-furnished";
    if (lower.includes("unfurn")) return "unfurnished";
    if (lower.includes("furn")) return "furnished";
  }
  return "semi-furnished";
}

function normalizePropertyType(value: unknown): PropertyType {
  if (typeof value === "string") {
    const lower = value.trim().toLowerCase().replace(/\s+/g, "-");
    const parsed = PropertyTypeSchema.safeParse(lower);
    if (parsed.success) return parsed.data;
    if (lower.includes("studio")) return "studio";
    if (lower.includes("villa") || lower.includes("duplex")) return "villa";
    if (lower.includes("independent") || lower.includes("row")) {
      return "independent-house";
    }
    if (lower === "pg") return "pg";
  }
  return "apartment";
}

function isValidImagePath(value: string): boolean {
  return (
    value.startsWith("/") ||
    value.startsWith("http://") ||
    value.startsWith("https://")
  );
}

function normalizeImages(doc: Record<string, unknown>): string[] {
  if (Array.isArray(doc.images)) {
    const valid = doc.images
      .filter(
        (item): item is string =>
          typeof item === "string" && isValidImagePath(item.trim())
      )
      .map((item) => item.trim())
      .slice(0, 10);
    if (valid.length > 0) return valid;
  }
  if (typeof doc.imageUrl === "string" && isValidImagePath(doc.imageUrl.trim())) {
    return [doc.imageUrl.trim()];
  }
  return ["/images/prop1.jpg"];
}

function normalizeAmenities(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    .map((item) => item.trim().slice(0, 40))
    .slice(0, 20);
}

/**
 * Normalizes a raw Firestore or legacy v1 property document into the v2
 * Property shape. Never throws; returns null and logs on invalid data.
 */
export function normalizeProperty(
  raw: unknown,
  fallbackId?: string
): Property | null {
  if (!raw || typeof raw !== "object") {
    console.warn("[normalizeProperty] Invalid property skipped:", fallbackId ?? "unknown");
    return null;
  }

  const doc = raw as Record<string, unknown>;
  const id =
    typeof doc.id === "string" && doc.id.trim().length > 0
      ? doc.id.trim()
      : fallbackId?.trim() || "";

  if (!id) {
    console.warn("[normalizeProperty] Missing property id");
    return null;
  }

  const city =
    typeof doc.city === "string" && doc.city.trim().length > 0
      ? doc.city.trim()
      : "";
  const addressRaw =
    typeof doc.address === "string" && doc.address.trim().length > 0
      ? doc.address.trim()
      : typeof doc.location === "string" && doc.location.trim().length > 0
        ? doc.location.trim()
        : city;
  const locality =
    typeof doc.locality === "string" && doc.locality.trim().length > 0
      ? doc.locality.trim()
      : addressRaw.split(",")[0]?.trim() || city;

  const cityFallback = CITY_CENTER_FALLBACK[city.toLowerCase()];
  const lat = toFiniteNumber(doc.lat) ?? cityFallback?.lat ?? 20.5937;
  const lng = toFiniteNumber(doc.lng) ?? cityFallback?.lng ?? 78.9629;

  const candidate = {
    id,
    schemaVersion: 2 as const,
    title: typeof doc.title === "string" ? doc.title.trim() : "",
    city,
    locality,
    address: addressRaw.slice(0, 200),
    rent: toInt(doc.rent ?? doc.rentPrice) ?? 0,
    deposit:
      doc.deposit !== undefined ? toInt(doc.deposit) : undefined,
    bedrooms: toInt(doc.bedrooms ?? doc.beds) ?? 0,
    bathrooms: toInt(doc.bathrooms ?? doc.baths) ?? 1,
    areaSqFt: toFiniteNumber(doc.areaSqFt ?? doc.areaSqft) ?? 0,
    furnishing: normalizeFurnishing(doc.furnishing),
    propertyType: normalizePropertyType(doc.propertyType),
    petFriendly: typeof doc.petFriendly === "boolean" ? doc.petFriendly : false,
    amenities: normalizeAmenities(doc.amenities),
    images: normalizeImages(doc),
    lat,
    lng,
    nearby: Array.isArray(doc.nearby) ? doc.nearby : undefined,
    availableFrom:
      typeof doc.availableFrom === "string" && doc.availableFrom.trim()
        ? doc.availableFrom.trim()
        : undefined,
    createdAt: toIsoString(doc.createdAt),
  };

  const parsed = PropertySchema.safeParse(candidate);
  if (!parsed.success) {
    console.warn(
      "[normalizeProperty] Invalid property skipped:",
      id,
      parsed.error.issues
    );
    return null;
  }

  return parsed.data;
}
