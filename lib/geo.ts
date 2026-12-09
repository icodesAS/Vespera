import { LANDMARKS, type Landmark } from "@/data/landmarks";

const EARTH_RADIUS_KM = 6371;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Computes the great-circle distance in kilometers between two lat/lng points
 * using the Haversine formula.
 */
export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

/**
 * Rounds a kilometer distance to the given decimal places (default 1).
 */
export function roundDistanceKm(km: number, decimals = 1): number {
  const factor = 10 ** decimals;
  return Math.round(km * factor) / factor;
}

/**
 * Finds the best matching known landmark from LANDMARKS for a user's workplace
 * or landmark query string. Prefers landmarks in the specified city if given.
 */
export function findMatchingLandmark(
  query: string,
  city?: string
): Landmark | null {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;

  const cityNormalized = city?.trim().toLowerCase();

  const matches = (landmark: Landmark) => {
    const candidates = [landmark.name, ...(landmark.aliases ?? [])];
    return candidates.some((candidate) => {
      const lower = candidate.toLowerCase();
      return lower.includes(normalized) || normalized.includes(lower);
    });
  };

  if (cityNormalized) {
    const cityMatch = LANDMARKS.find(
      (lm) => lm.city.toLowerCase() === cityNormalized && matches(lm)
    );
    if (cityMatch) return cityMatch;
  }

  return LANDMARKS.find(matches) ?? null;
}
