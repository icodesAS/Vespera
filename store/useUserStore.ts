"use client";

import { create } from "zustand";
import {
  ensureUserDoc,
  flushSwipes,
  queueSwipe,
  savePreferences,
  type AuthUserLike,
} from "@/lib/firestore/users";
import type { Preferences, UserDoc } from "@/schemas/user";

interface UserStore {
  profile: UserDoc | null;
  preferences: Preferences | null;
  likedIds: string[];
  skippedIds: string[];
  isLoading: boolean;

  hydrateUserDoc: (doc: UserDoc | null) => void;
  syncUser: (user: AuthUserLike) => Promise<UserDoc | null>;
  setPreferences: (preferences: Preferences | null) => void;
  updatePreferences: (uid: string, preferences: Preferences) => Promise<void>;
  likeProperty: (propertyId: string, uid?: string) => void;
  skipProperty: (propertyId: string, uid?: string) => void;
  removeLiked: (propertyId: string, uid?: string) => void;
  undoSwipe: (
    propertyId: string,
    previousAction: "like" | "skip",
    uid?: string
  ) => void;
  flushPendingSwipes: (uid?: string) => Promise<void>;
  clearUser: () => void;
}

export const useUserStore = create<UserStore>((set, get) => ({
  profile: null,
  preferences: null,
  likedIds: [],
  skippedIds: [],
  isLoading: false,

  hydrateUserDoc: (doc) =>
    set({
      profile: doc,
      preferences: doc?.preferences ?? null,
      likedIds: doc?.likedPropertyIds ?? [],
      skippedIds: doc?.skippedPropertyIds ?? [],
      isLoading: false,
    }),

  syncUser: async (user) => {
    set({ isLoading: true });
    try {
      const doc = await ensureUserDoc(user);
      get().hydrateUserDoc(doc);
      return doc;
    } catch (error) {
      console.error("[useUserStore] Failed to sync user doc:", error);
      set({ isLoading: false });
      return null;
    }
  },

  setPreferences: (preferences) => set({ preferences }),

  updatePreferences: async (uid, preferences) => {
    const saved = await savePreferences(uid, preferences);
    set((state) => ({
      preferences: saved,
      profile: state.profile
        ? {
            ...state.profile,
            preferences: saved,
            onboardingComplete: true,
          }
        : null,
    }));
  },

  likeProperty: (propertyId, uid) => {
    set((state) => ({
      likedIds: state.likedIds.includes(propertyId)
        ? state.likedIds
        : [...state.likedIds, propertyId],
      skippedIds: state.skippedIds.filter((id) => id !== propertyId),
    }));
    const activeUid = uid ?? get().profile?.uid;
    if (activeUid) {
      queueSwipe(activeUid, propertyId, "like");
    }
  },

  skipProperty: (propertyId, uid) => {
    set((state) => ({
      skippedIds: state.skippedIds.includes(propertyId)
        ? state.skippedIds
        : [...state.skippedIds, propertyId],
      likedIds: state.likedIds.filter((id) => id !== propertyId),
    }));
    const activeUid = uid ?? get().profile?.uid;
    if (activeUid) {
      queueSwipe(activeUid, propertyId, "skip");
    }
  },

  removeLiked: (propertyId, uid) => {
    set((state) => ({
      likedIds: state.likedIds.filter((id) => id !== propertyId),
    }));
    const activeUid = uid ?? get().profile?.uid;
    if (activeUid) {
      queueSwipe(activeUid, propertyId, "unlike");
    }
  },

  undoSwipe: (propertyId, previousAction, uid) => {
    const activeUid = uid ?? get().profile?.uid;
    if (previousAction === "like") {
      set((state) => ({
        likedIds: state.likedIds.filter((id) => id !== propertyId),
      }));
      if (activeUid) queueSwipe(activeUid, propertyId, "unlike");
    } else {
      set((state) => ({
        skippedIds: state.skippedIds.filter((id) => id !== propertyId),
      }));
      if (activeUid) queueSwipe(activeUid, propertyId, "unskip");
    }
  },

  flushPendingSwipes: async (uid) => {
    await flushSwipes(uid ?? get().profile?.uid);
  },

  clearUser: () =>
    set({
      profile: null,
      preferences: null,
      likedIds: [],
      skippedIds: [],
      isLoading: false,
    }),
}));
