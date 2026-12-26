import "@/lib/amplify-config";
import { getCurrentUser } from "aws-amplify/auth";
import { generateClient } from "aws-amplify/data";
import type { Schema } from "../../../amplify/data/resource";
import type { Sex } from "@/lib/types";

export type UserProfile = Schema["UserProfile"]["type"];

export interface ProfileInput {
  name: string;
  email: string;
  age: number;
  sex: Sex;
  weight: number;
  height: number;
  activityLevel: "sedentary" | "light" | "moderate" | "active" | "very_active";
  jobType: "office" | "mixed" | "physical";
  goal: "deficit" | "maintenance" | "surplus";
  deficitLevel: "light" | "moderate";
  surplusLevel: "light" | "moderate";
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
  /** Weekly workout goal history, JSON (see src/lib/streaks/goals.ts). */
  workoutGoals?: string;
}

let client: ReturnType<typeof generateClient<Schema>> | null = null;

/** Lazily created so Amplify is configured (import above) before first use. */
export function getDataClient() {
  if (!client) client = generateClient<Schema>();
  return client;
}

type ListPage<T> = {
  data: T[];
  errors?: readonly { message: string }[];
  nextToken?: string | null;
};

let ownerPromise: Promise<string> | null = null;

/**
 * The signed-in user's `owner` value ("<sub>::<username>", Amplify's default
 * owner claim), the partition key of the per-user indexes (listMealsByOwnerAndDate…).
 * Querying an index reads only this user's rows; a plain `list` scans every
 * user's. Cached per page load (sign-out reloads the page).
 */
export function getOwnerId(): Promise<string> {
  if (!ownerPromise) {
    ownerPromise = getCurrentUser()
      .then(({ userId, username }) => `${userId}::${username}`)
      .catch((error) => {
        ownerPromise = null;
        throw error;
      });
  }
  return ownerPromise;
}

/**
 * Follow nextToken until the end. Filters apply per page, so a page can be
 * empty while later pages still hold matches: never trust the first page alone.
 */
export async function listAll<T>(
  fetchPage: (nextToken?: string) => Promise<ListPage<T>>,
  stopWhen?: (items: T[]) => boolean,
): Promise<T[]> {
  const items: T[] = [];
  let nextToken: string | undefined;
  do {
    const page = await fetchPage(nextToken);
    if (page.errors?.length) throw new Error(page.errors[0].message);
    items.push(...page.data);
    if (stopWhen?.(items)) break;
    nextToken = page.nextToken ?? undefined;
  } while (nextToken);
  return items;
}

let profileCache: Promise<UserProfile | null> | null = null;

/**
 * The signed-in user's profile, or null if none exists yet. Cached per page
 * load: the dashboard, the weekly goal card and the profile screen all need
 * it. Every write goes through setCachedProfile.
 */
export function getMyProfile(): Promise<UserProfile | null> {
  if (!profileCache) {
    profileCache = (async () => {
      const owner = await getOwnerId();
      const models = getDataClient().models;
      const found = await listAll(
        (nextToken) => models.UserProfile.listProfilesByOwner({ owner }, { nextToken }),
        (items) => items.length > 0,
      );
      return found[0] ?? null;
    })().catch((error) => {
      profileCache = null; // retry next time
      throw error;
    });
  }
  return profileCache;
}

/** Keep the cached profile in step after saving it. */
export function setCachedProfile(profile: UserProfile): void {
  profileCache = Promise.resolve(profile);
}

/** Update the existing profile, or create one if the user has none. */
export async function saveMyProfile(input: ProfileInput): Promise<UserProfile> {
  const models = getDataClient().models;
  const existing = await getMyProfile();
  const res = existing
    ? await models.UserProfile.update({ id: existing.id, ...input })
    : await models.UserProfile.create(input);
  if (res.errors?.length) throw new Error(res.errors[0].message);
  if (!res.data) throw new Error("No se pudo guardar el perfil");
  setCachedProfile(res.data);
  return res.data;
}
