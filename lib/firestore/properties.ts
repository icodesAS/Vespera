"use client";

import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { SEED_PROPERTIES } from "@/data/seed-properties";
import { normalizeProperty } from "@/lib/firestore/normalize";
import type { Property } from "@/schemas/property";

export type PropertiesSource = "firestore" | "seed";

export interface PropertiesFetchResult {
  properties: Property[];
  source: PropertiesSource;
}

/**
 * Fetches the property catalogue with a single getDocs call (never onSnapshot).
 * Falls back to SEED_PROPERTIES if Firestore is unconfigured, empty, or fails.
 */
export async function getPropertiesWithSource(): Promise<PropertiesFetchResult> {
  if (!db) {
    return { properties: SEED_PROPERTIES, source: "seed" };
  }

  try {
    const snapshot = await getDocs(collection(db, "properties"));
    const normalized: Property[] = [];
    let hasV2Docs = false;

    snapshot.forEach((docSnap) => {
      const raw = docSnap.data();
      if (raw && typeof raw === "object" && (raw as { schemaVersion?: unknown }).schemaVersion === 2) {
        hasV2Docs = true;
      }
      const prop = normalizeProperty(raw, docSnap.id);
      if (prop) {
        normalized.push(prop);
      }
    });

    if (normalized.length === 0) {
      return { properties: SEED_PROPERTIES, source: "seed" };
    }

    if (hasV2Docs) {
      return { properties: normalized, source: "firestore" };
    }

    // Firestore only has un-migrated v1 test docs and has not been seeded with v2 yet:
    // keep the 20 seed homes first so the catalogue is never hidden by a single test doc.
    const combined = Array.from(
      new Map([...SEED_PROPERTIES, ...normalized].map((prop) => [prop.id, prop])).values()
    );
    return { properties: combined, source: "seed" };
  } catch (error) {
    console.warn(
      "[getProperties] Firestore read failed, falling back to seed:",
      error
    );
    return { properties: SEED_PROPERTIES, source: "seed" };
  }
}

export async function getProperties(): Promise<Property[]> {
  const result = await getPropertiesWithSource();
  return result.properties;
}
