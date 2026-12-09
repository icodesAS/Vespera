"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { LANDMARKS } from "@/data/landmarks";
import { SEED_PROPERTIES } from "@/data/seed-properties";
import { isFirebaseConfigured } from "@/lib/firebase";
import {
  getPropertiesWithSource,
  type PropertiesSource,
} from "@/lib/firestore/properties";
import { haversineKm, roundDistanceKm } from "@/lib/geo";
import { PropertySchema, type Property } from "@/schemas/property";

const SEED_VALIDATION = (() => {
  const failures: string[] = [];
  let validCount = 0;

  SEED_PROPERTIES.forEach((item, idx) => {
    const result = PropertySchema.safeParse(item);
    if (result.success) {
      validCount += 1;
    } else {
      failures.push(
        `${item?.id ?? idx}: ${result.error.issues.map((i) => i.message).join(", ")}`
      );
    }
  });

  return {
    validCount,
    total: SEED_PROPERTIES.length,
    failures,
  };
})();

const SAMPLE_GEO_DISTANCE = (() => {
  const banerHome = SEED_PROPERTIES.find((p) => p.id === "prop-003");
  const hinjewadi = LANDMARKS.find((l) => l.id === "pune-hinjewadi-p1");
  if (!banerHome || !hinjewadi) return null;
  const km = roundDistanceKm(
    haversineKm(banerHome.lat, banerHome.lng, hinjewadi.lat, hinjewadi.lng)
  );
  return {
    from: `${banerHome.title} (${banerHome.locality})`,
    to: hinjewadi.name,
    km,
  };
})();

export default function DevHealthPage() {
  const [loadedProperties, setLoadedProperties] = useState<Property[]>([]);
  const [source, setSource] = useState<PropertiesSource | "loading">("loading");
  const [error, setError] = useState<string | null>(null);

  const seedValidation = SEED_VALIDATION;
  const sampleGeoDistance = SAMPLE_GEO_DISTANCE;

  const loadCatalogue = useCallback(async () => {
    setSource("loading");
    setError(null);
    try {
      const result = await getPropertiesWithSource();
      setLoadedProperties(result.properties);
      setSource(result.source);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load properties");
      setLoadedProperties(SEED_PROPERTIES);
      setSource("seed");
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadCatalogue();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadCatalogue]);

  const allValid = seedValidation.validCount === seedValidation.total;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-6 py-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
              Phase 2 Temporary Health Check
            </p>
            <h1 className="text-3xl font-bold mt-1">Vespera Data Layer Health</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={loadCatalogue}
              className="rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 px-4 py-2 text-sm font-medium transition"
            >
              Reload getProperties()
            </button>
            <Link
              href="/"
              className="rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 text-sm font-semibold transition"
            >
              Back to App
            </Link>
          </div>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <p className="text-xs uppercase tracking-wider text-slate-400">
              Zod Seed Validation
            </p>
            <p
              className={`text-2xl font-bold mt-2 ${
                allValid ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              seed valid: {seedValidation.validCount}/{seedValidation.total}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {allValid
                ? "All seed homes match PropertySchema v2."
                : `${seedValidation.failures.length} validation failure(s).`}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <p className="text-xs uppercase tracking-wider text-slate-400">
              getProperties() Result
            </p>
            <p className="text-2xl font-bold mt-2 text-sky-400">
              {source === "loading"
                ? "Loading..."
                : `${loadedProperties.length} homes (${source})`}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Firebase configured: {isFirebaseConfigured ? "Yes" : "No (seed fallback)"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <p className="text-xs uppercase tracking-wider text-slate-400">
              Landmarks &amp; Haversine Geo
            </p>
            <p className="text-2xl font-bold mt-2 text-violet-400">
              {LANDMARKS.length} landmarks
            </p>
            {sampleGeoDistance && (
              <p className="text-xs text-slate-400 mt-1">
                {sampleGeoDistance.from} to {sampleGeoDistance.to}:{" "}
                <span className="text-slate-200 font-semibold">
                  {sampleGeoDistance.km} km
                </span>
              </p>
            )}
          </div>
        </section>

        {seedValidation.failures.length > 0 && (
          <section className="rounded-2xl border border-rose-500/40 bg-rose-950/30 p-5">
            <h2 className="text-sm font-semibold text-rose-300 mb-2">
              Seed Validation Failures
            </h2>
            <ul className="list-disc pl-5 text-xs text-rose-200 space-y-1">
              {seedValidation.failures.map((msg) => (
                <li key={msg}>{msg}</li>
              ))}
            </ul>
          </section>
        )}

        {error && (
          <section className="rounded-2xl border border-amber-500/40 bg-amber-950/30 p-4 text-sm text-amber-200">
            Note: {error}
          </section>
        )}

        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              Loaded Properties ({loadedProperties.length})
            </h2>
            <span className="text-xs text-slate-400">
              Source: {source}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900 text-xs uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">City / Locality</th>
                  <th className="px-4 py-3">Rent</th>
                  <th className="px-4 py-3">BHK</th>
                  <th className="px-4 py-3">Furnishing</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Pets</th>
                  <th className="px-4 py-3">Coords</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {loadedProperties.map((prop) => (
                  <tr key={prop.id} className="hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-mono text-xs text-amber-300">
                      {prop.id}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-100">
                      {prop.title}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {prop.locality}, {prop.city}
                    </td>
                    <td className="px-4 py-3 text-emerald-300 font-medium">
                      ₹{prop.rent.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {prop.bedrooms} BHK
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {prop.furnishing}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {prop.propertyType}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {prop.petFriendly ? "Yes" : "No"}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-400">
                      {prop.lat.toFixed(3)}, {prop.lng.toFixed(3)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
