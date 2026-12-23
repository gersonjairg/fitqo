import "@/lib/amplify-config";
import { generateClient } from "aws-amplify/data";
import type { Schema } from "../../../amplify/data/resource";

export type UserProfile = Schema["UserProfile"]["type"];

export interface ProfileInput {
  name: string;
  email: string;
  age: number;
  sex: "male" | "female";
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

/**
 * Follow nextToken until the end. List queries scan the table and apply the
 * owner/filter rules per page, so a page can be empty while later pages still
 * hold matches: never trust the first page alone.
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

/** The signed-in user's profile (owner-scoped), or null if none exists yet. */
export async function getMyProfile(): Promise<UserProfile | null> {
  const models = getDataClient().models;
  const found = await listAll(
    (nextToken) => models.UserProfile.list({ nextToken }),
    (items) => items.length > 0,
  );
  return found[0] ?? null;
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
  return res.data;
}
