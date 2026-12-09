"use client";

import { create } from "zustand";
import { SEED_PROPERTIES } from "@/data/seed-properties";
import {
  getPropertiesWithSource,
  type PropertiesSource,
} from "@/lib/firestore/properties";
import type { Furnishing, Property } from "@/schemas/property";

export interface PropertyFilters {
  cities: string[];
  rentMin: number;
  rentMax: number;
  bhk: number[];
  furnishing: Furnishing[];
  petFriendlyOnly: boolean;
}

export const DEFAULT_FILTERS: PropertyFilters = {
  cities: [],
  rentMin: 0,
  rentMax: 100000,
  bhk: [],
  furnishing: [],
  petFriendlyOnly: false,
};

/**
 * Applies client-side filters to the property catalogue.
 */
export function applyPropertyFilters(
  catalogue: Property[],
  filters: PropertyFilters
): Property[] {
  return catalogue.filter((prop) => {
    if (
      filters.cities.length > 0 &&
      !filters.cities.some(
        (c) => c.toLowerCase() === prop.city.toLowerCase()
      )
    ) {
      return false;
    }

    if (prop.rent < filters.rentMin || prop.rent > filters.rentMax) {
      return false;
    }

    if (filters.bhk.length > 0 && !filters.bhk.includes(prop.bedrooms)) {
      return false;
    }

    if (
      filters.furnishing.length > 0 &&
      !filters.furnishing.includes(prop.furnishing)
    ) {
      return false;
    }

    if (filters.petFriendlyOnly && !prop.petFriendly) {
      return false;
    }

    return true;
  });
}

function orderFromIds(catalogue: Property[], deckOrder: string[]): Property[] {
  const byId = new Map(catalogue.map((prop) => [prop.id, prop]));
  return deckOrder
    .map((id) => byId.get(id))
    .filter((prop): prop is Property => Boolean(prop));
}

interface PropertyStore {
  catalogue: Property[];
  deckOrder: string[];
  currentIndex: number;
  filters: PropertyFilters;
  source: PropertiesSource;
  isLoadingProperties: boolean;

  // Backward-compatible state for Phase 1 pages (app/page.tsx)
  properties: Property[];
  likedIds: string[];
  skippedIds: string[];

  // Phase 2 actions
  loadCatalogue: () => Promise<void>;
  setFilters: (partial: Partial<PropertyFilters>) => void;
  resetFilters: () => void;
  setDeckOrder: (ids: string[]) => void;
  setCurrentIndex: (index: number) => void;
  nextCard: () => void;
  prevCard: () => void;

  // Backward-compatible actions for Phase 1 pages
  loadPropertiesFromFirestore: () => Promise<void>;
  likeCurrent: () => void;
  skipCurrent: () => void;
  reset: () => void;
  setProperties: (properties: Property[]) => void;
  setLikedIds: (ids: string[]) => void;
  movePropertyToTop: (propertyId: string) => void;
  removeFromLiked: (propertyId: string) => void;
}

export const usePropertyStore = create<PropertyStore>((set, get) => ({
  catalogue: SEED_PROPERTIES,
  deckOrder: SEED_PROPERTIES.map((p) => p.id),
  currentIndex: 0,
  filters: DEFAULT_FILTERS,
  source: "seed",
  isLoadingProperties: false,

  properties: SEED_PROPERTIES,
  likedIds: [],
  skippedIds: [],

  loadCatalogue: async () => {
    set({ isLoadingProperties: true });
    try {
      const { properties: loaded, source } = await getPropertiesWithSource();
      const filtered = applyPropertyFilters(loaded, get().filters);
      set({
        catalogue: loaded,
        deckOrder: filtered.map((p) => p.id),
        properties: filtered,
        currentIndex: 0,
        source,
        isLoadingProperties: false,
      });
    } catch (error) {
      console.error("[usePropertyStore] Failed to load catalogue:", error);
      set({ isLoadingProperties: false });
    }
  },

  setFilters: (partial) =>
    set((state) => {
      const nextFilters: PropertyFilters = { ...state.filters, ...partial };
      const filtered = applyPropertyFilters(state.catalogue, nextFilters);
      return {
        filters: nextFilters,
        deckOrder: filtered.map((p) => p.id),
        properties: filtered,
        currentIndex: 0,
      };
    }),

  resetFilters: () =>
    set((state) => {
      const filtered = applyPropertyFilters(state.catalogue, DEFAULT_FILTERS);
      return {
        filters: DEFAULT_FILTERS,
        deckOrder: filtered.map((p) => p.id),
        properties: filtered,
        currentIndex: 0,
      };
    }),

  setDeckOrder: (ids) =>
    set((state) => ({
      deckOrder: ids,
      properties: orderFromIds(state.catalogue, ids),
      currentIndex: 0,
    })),

  setCurrentIndex: (index) => set({ currentIndex: Math.max(0, index) }),

  nextCard: () =>
    set((state) => ({
      currentIndex: Math.min(state.currentIndex + 1, state.properties.length),
    })),

  prevCard: () =>
    set((state) => ({
      currentIndex: Math.max(0, state.currentIndex - 1),
    })),

  loadPropertiesFromFirestore: async () => {
    await get().loadCatalogue();
  },

  likeCurrent: () =>
    set((state) => {
      const currentProperty = state.properties[state.currentIndex];
      if (!currentProperty) return state;

      const newLikedIds = state.likedIds.includes(currentProperty.id)
        ? state.likedIds
        : [...state.likedIds, currentProperty.id];

      return {
        likedIds: newLikedIds,
        currentIndex: state.currentIndex + 1,
      };
    }),

  skipCurrent: () =>
    set((state) => {
      const currentProperty = state.properties[state.currentIndex];
      if (!currentProperty) return state;

      const newSkippedIds = state.skippedIds.includes(currentProperty.id)
        ? state.skippedIds
        : [...state.skippedIds, currentProperty.id];

      return {
        skippedIds: newSkippedIds,
        currentIndex: state.currentIndex + 1,
      };
    }),

  reset: () =>
    set({
      currentIndex: 0,
      likedIds: [],
      skippedIds: [],
    }),

  setProperties: (properties) =>
    set({
      properties,
      deckOrder: properties.map((p) => p.id),
    }),

  setLikedIds: (ids) => set({ likedIds: ids }),

  movePropertyToTop: (propertyId) =>
    set((state) => {
      const propertyIndex = state.properties.findIndex(
        (p) => p.id === propertyId
      );
      if (propertyIndex === -1) return state;

      const updatedProperties = state.properties.filter(
        (p) => p.id !== propertyId
      );
      const reorderedProperties = [
        state.properties[propertyIndex],
        ...updatedProperties,
      ];

      return {
        properties: reorderedProperties,
        deckOrder: reorderedProperties.map((p) => p.id),
        currentIndex: 0,
        skippedIds: [],
      };
    }),

  removeFromLiked: (propertyId) =>
    set((state) => ({
      likedIds: state.likedIds.filter((id) => id !== propertyId),
    })),
}));
