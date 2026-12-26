import type { ProfileInput, UserProfile } from "@/lib/data/profile";
import { calculateTDEE } from "@/lib/utils/tdee";

/** Profile fields that can be edited one at a time from the profile screen. */
export type ProfileChanges = Partial<
  Pick<
    ProfileInput,
    "age" | "sex" | "weight" | "height" | "activityLevel" | "jobType" | "goal" | "deficitLevel" | "surplusLevel"
  >
>;

/**
 * The full profile input after applying `changes`, with the daily targets
 * recalculated by the same formula as onboarding. The weekly workout goal is
 * left out so the update keeps it.
 */
export function profileInputWith(profile: UserProfile, changes: ProfileChanges): ProfileInput {
  const next = {
    age: profile.age,
    sex: profile.sex ?? "male",
    weight: profile.weight,
    height: profile.height,
    activityLevel: profile.activityLevel ?? "moderate",
    jobType: profile.jobType ?? "office",
    goal: profile.goal ?? "maintenance",
    deficitLevel: profile.deficitLevel ?? "light",
    surplusLevel: profile.surplusLevel ?? "light",
    ...changes,
  };
  const result = calculateTDEE(next);
  return {
    name: profile.name,
    email: profile.email,
    ...next,
    targetCalories: result.targetCalories,
    targetProtein: result.targetProtein,
    targetCarbs: result.targetCarbs,
    targetFat: result.targetFat,
  };
}
