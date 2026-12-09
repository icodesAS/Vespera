import { z } from "zod";
import { FurnishingSchema } from "./property";

export const PrioritySchema = z.enum([
  "budget",
  "space",
  "commute",
  "safety",
  "quiet",
  "greenery",
  "nightlife",
]);
export type Priority = z.infer<typeof PrioritySchema>;

export const PreferencesSchema = z.object({
  budgetMin: z.number().int().min(0),
  budgetMax: z.number().int().min(0),
  cities: z.array(z.string()).max(5),
  bhk: z.array(z.number().int().min(0).max(6)).max(6),
  furnishing: z.array(FurnishingSchema),
  petFriendly: z.boolean(),
  workplace: z.string().max(80).optional(), // free text, e.g. "EON IT Park, Pune"
  priorities: z.array(PrioritySchema).max(3),
  notes: z.string().max(300).optional(),
});
export type Preferences = z.infer<typeof PreferencesSchema>;

export const UserDocSchema = z.object({
  uid: z.string(),
  schemaVersion: z.literal(2),
  email: z.string().nullable(),
  displayName: z.string().nullable(),
  isAnonymous: z.boolean(),
  createdAt: z.string(),
  onboardingComplete: z.boolean(),
  preferences: PreferencesSchema.nullable(),
  likedPropertyIds: z.array(z.string()).max(200),
  skippedPropertyIds: z.array(z.string()).max(500),
  lastAiPreferenceText: z.string().nullable().optional(), // legacy v1 field, kept
});
export type UserDoc = z.infer<typeof UserDocSchema>;
