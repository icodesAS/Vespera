"use client";

import {
  arrayRemove,
  arrayUnion,
  doc,
  getDoc,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  PreferencesSchema,
  UserDocSchema,
  type Preferences,
  type UserDoc,
} from "@/schemas/user";

export interface AuthUserLike {
  uid: string;
  email: string | null;
  displayName: string | null;
  isAnonymous: boolean;
}

export type SwipeAction = "like" | "skip" | "unlike" | "unskip";

interface PendingUserSwipes {
  addLiked: Set<string>;
  removeLiked: Set<string>;
  addSkipped: Set<string>;
  removeSkipped: Set<string>;
}

const DEBOUNCE_MS = 1500;
const pendingByUid = new Map<string, PendingUserSwipes>();
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let lifecycleListenersRegistered = false;

function toIsoString(value: unknown): string {
  if (typeof value === "string" && value.trim().length > 0) {
    return value;
  }
  if (value && typeof value === "object") {
    const maybeTimestamp = value as { toDate?: () => Date; seconds?: number };
    if (typeof maybeTimestamp.toDate === "function") {
      try {
        return maybeTimestamp.toDate().toISOString();
      } catch {
        // fall through
      }
    }
    if (typeof maybeTimestamp.seconds === "number") {
      return new Date(maybeTimestamp.seconds * 1000).toISOString();
    }
  }
  return new Date().toISOString();
}

function toStringArray(value: unknown, max: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string" && item.length > 0)
    .slice(0, max);
}

function getOrCreatePending(uid: string): PendingUserSwipes {
  let entry = pendingByUid.get(uid);
  if (!entry) {
    entry = {
      addLiked: new Set(),
      removeLiked: new Set(),
      addSkipped: new Set(),
      removeSkipped: new Set(),
    };
    pendingByUid.set(uid, entry);
  }
  return entry;
}

function registerLifecycleFlush() {
  if (lifecycleListenersRegistered || typeof window === "undefined") return;
  lifecycleListenersRegistered = true;

  window.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      void flushSwipes();
    }
  });

  window.addEventListener("pagehide", () => {
    void flushSwipes();
  });
}

/**
 * Ensures `users/{uid}` exists in Firestore with the v2 UserDoc schema.
 * Safe to call repeatedly (idempotent via merge: true).
 */
export async function ensureUserDoc(
  user: AuthUserLike
): Promise<UserDoc | null> {
  if (!db) return null;

  const userRef = doc(db, "users", user.uid);
  const snapshot = await getDoc(userRef);
  const existing = snapshot.exists()
    ? (snapshot.data() as Record<string, unknown>)
    : null;

  const parsedPreferences = existing?.preferences
    ? PreferencesSchema.safeParse(existing.preferences)
    : null;

  const candidate: UserDoc = UserDocSchema.parse({
    uid: user.uid,
    schemaVersion: 2,
    email:
      typeof existing?.email === "string" ? existing.email : user.email ?? null,
    displayName:
      typeof existing?.displayName === "string"
        ? existing.displayName
        : user.displayName ?? null,
    isAnonymous:
      typeof existing?.isAnonymous === "boolean"
        ? existing.isAnonymous
        : Boolean(user.isAnonymous),
    createdAt: existing?.createdAt
      ? toIsoString(existing.createdAt)
      : new Date().toISOString(),
    onboardingComplete:
      typeof existing?.onboardingComplete === "boolean"
        ? existing.onboardingComplete
        : false,
    preferences: parsedPreferences?.success ? parsedPreferences.data : null,
    likedPropertyIds: toStringArray(existing?.likedPropertyIds, 200),
    skippedPropertyIds: toStringArray(existing?.skippedPropertyIds, 500),
    lastAiPreferenceText:
      typeof existing?.lastAiPreferenceText === "string"
        ? existing.lastAiPreferenceText
        : null,
  });

  if (!snapshot.exists() || existing?.schemaVersion !== 2) {
    await setDoc(userRef, candidate, { merge: true });
  }

  return candidate;
}

/**
 * Validates preferences with Zod and saves them to `users/{uid}`
 * with `onboardingComplete: true`.
 */
export async function savePreferences(
  uid: string,
  preferences: Preferences
): Promise<Preferences> {
  const parsed = PreferencesSchema.parse(preferences);

  if (db) {
    const userRef = doc(db, "users", uid);
    await setDoc(
      userRef,
      {
        uid,
        schemaVersion: 2,
        preferences: parsed,
        onboardingComplete: true,
      },
      { merge: true }
    );
  }

  return parsed;
}

/**
 * Queues a swipe action in memory and flushes it to Firestore 1.5s after
 * the last swipe (or on page hide / visibilitychange).
 */
export function queueSwipe(
  uid: string,
  propertyId: string,
  action: SwipeAction
): void {
  if (!uid || !propertyId) return;
  registerLifecycleFlush();

  const pending = getOrCreatePending(uid);

  if (action === "like") {
    pending.addLiked.add(propertyId);
    pending.removeLiked.delete(propertyId);
    pending.addSkipped.delete(propertyId);
  } else if (action === "unlike") {
    pending.removeLiked.add(propertyId);
    pending.addLiked.delete(propertyId);
  } else if (action === "skip") {
    pending.addSkipped.add(propertyId);
    pending.removeSkipped.delete(propertyId);
    pending.addLiked.delete(propertyId);
  } else if (action === "unskip") {
    pending.removeSkipped.add(propertyId);
    pending.addSkipped.delete(propertyId);
  }

  if (flushTimer) {
    clearTimeout(flushTimer);
  }

  flushTimer = setTimeout(() => {
    flushTimer = null;
    void flushSwipes(uid);
  }, DEBOUNCE_MS);
}

async function flushUidSwipes(uid: string): Promise<void> {
  const pending = pendingByUid.get(uid);
  if (!pending) return;

  const addLiked = Array.from(pending.addLiked);
  const removeLiked = Array.from(pending.removeLiked);
  const addSkipped = Array.from(pending.addSkipped);
  const removeSkipped = Array.from(pending.removeSkipped);

  if (
    addLiked.length === 0 &&
    removeLiked.length === 0 &&
    addSkipped.length === 0 &&
    removeSkipped.length === 0
  ) {
    pendingByUid.delete(uid);
    return;
  }

  pendingByUid.delete(uid);

  if (!db) return;
  const userRef = doc(db, "users", uid);

  try {
    // Firestore rejects arrayUnion + arrayRemove on the same field in one updateDoc.
    const primaryUpdate: Record<string, unknown> = {};
    const secondaryUpdate: Record<string, unknown> = {};

    if (addLiked.length > 0) {
      primaryUpdate.likedPropertyIds = arrayUnion(...addLiked);
    }
    if (removeLiked.length > 0) {
      if (addLiked.length > 0) {
        secondaryUpdate.likedPropertyIds = arrayRemove(...removeLiked);
      } else {
        primaryUpdate.likedPropertyIds = arrayRemove(...removeLiked);
      }
    }

    if (addSkipped.length > 0) {
      primaryUpdate.skippedPropertyIds = arrayUnion(...addSkipped);
    }
    if (removeSkipped.length > 0) {
      if (addSkipped.length > 0) {
        secondaryUpdate.skippedPropertyIds = arrayRemove(...removeSkipped);
      } else {
        primaryUpdate.skippedPropertyIds = arrayRemove(...removeSkipped);
      }
    }

    if (Object.keys(primaryUpdate).length > 0) {
      await updateDoc(userRef, primaryUpdate);
    }
    if (Object.keys(secondaryUpdate).length > 0) {
      await updateDoc(userRef, secondaryUpdate);
    }
  } catch (error) {
    // Restore unsent IDs so swipes are not silently lost on transient failure.
    const restored = getOrCreatePending(uid);
    addLiked.forEach((id) => restored.addLiked.add(id));
    removeLiked.forEach((id) => restored.removeLiked.add(id));
    addSkipped.forEach((id) => restored.addSkipped.add(id));
    removeSkipped.forEach((id) => restored.removeSkipped.add(id));
    console.warn("[flushSwipes] Failed to flush swipes:", error);
  }
}

/**
 * Immediately flushes pending swipes for a given user (or all users if omitted)
 * using Firestore `arrayUnion` / `arrayRemove`.
 */
export async function flushSwipes(uid?: string): Promise<void> {
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }

  if (uid) {
    await flushUidSwipes(uid);
    return;
  }

  const uids = Array.from(pendingByUid.keys());
  await Promise.all(uids.map((id) => flushUidSwipes(id)));
}

export function getPendingSwipeCount(uid?: string): number {
  if (uid) {
    const entry = pendingByUid.get(uid);
    if (!entry) return 0;
    return (
      entry.addLiked.size +
      entry.removeLiked.size +
      entry.addSkipped.size +
      entry.removeSkipped.size
    );
  }

  let total = 0;
  for (const entry of pendingByUid.values()) {
    total +=
      entry.addLiked.size +
      entry.removeLiked.size +
      entry.addSkipped.size +
      entry.removeSkipped.size;
  }
  return total;
}
