import { describe, expect, it } from "vitest";
import type { UserProfile } from "@/lib/data/profile";
import { calculateTDEE } from "@/lib/utils/tdee";
import { profileInputWith } from "./edit";

const profile = {
  id: "p1",
  name: "Ana",
  email: "ana@example.com",
  age: 30,
  sex: "female",
  weight: 65,
  height: 165,
  activityLevel: "moderate",
  jobType: "office",
  goal: "maintenance",
  deficitLevel: "light",
  surplusLevel: "light",
  targetCalories: 1,
  targetProtein: 1,
  targetCarbs: 1,
  targetFat: 1,
  workoutGoals: '[{"from":"2026-01-05","goal":3}]',
} as unknown as UserProfile;

describe("profileInputWith", () => {
  it("applies the change and recalculates the targets", () => {
    const input = profileInputWith(profile, { weight: 70 });
    const expected = calculateTDEE({
      weight: 70,
      height: 165,
      age: 30,
      sex: "female",
      activityLevel: "moderate",
      jobType: "office",
      goal: "maintenance",
      deficitLevel: "light",
      surplusLevel: "light",
    });
    expect(input.weight).toBe(70);
    expect(input.targetCalories).toBe(expected.targetCalories);
    expect(input.targetProtein).toBe(expected.targetProtein);
  });

  it("keeps everything else, and leaves the workout goals alone", () => {
    const input = profileInputWith(profile, { goal: "deficit", deficitLevel: "moderate" });
    expect(input).toMatchObject({ name: "Ana", email: "ana@example.com", age: 30, height: 165, goal: "deficit" });
    expect(input).not.toHaveProperty("workoutGoals");
    expect(input.targetCalories).toBeLessThan(profileInputWith(profile, {}).targetCalories);
  });
});
