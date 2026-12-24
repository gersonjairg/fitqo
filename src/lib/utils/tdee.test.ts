import { describe, it, expect } from "vitest";
import { calculateTDEE } from "./tdee";
import type { TDEEInput } from "@/lib/types";

describe("calculateTDEE", () => {
  const baseMaleInput: TDEEInput = {
    weight: 80,
    height: 180,
    age: 25,
    sex: "male",
    activityLevel: "moderate",
    jobType: "office",
    goal: "maintenance",
  };

  const baseFemaleInput: TDEEInput = {
    weight: 60,
    height: 165,
    age: 28,
    sex: "female",
    activityLevel: "moderate",
    jobType: "office",
    goal: "maintenance",
  };

  describe("BMR calculation (Mifflin-St Jeor)", () => {
    it("calculates BMR correctly for male", () => {
      const result = calculateTDEE(baseMaleInput);
      // Male: (10 × 80) + (6.25 × 180) - (5 × 25) + 5 = 800 + 1125 - 125 + 5 = 1805
      expect(result.bmr).toBe(1805);
    });

    it("calculates BMR correctly for female", () => {
      const result = calculateTDEE(baseFemaleInput);
      // Female: (10 × 60) + (6.25 × 165) - (5 × 28) - 161 = 600 + 1031.25 - 140 - 161 = 1330.25 → 1330
      expect(result.bmr).toBe(1330);
    });

    it("uses the midpoint constant when the user prefers not to say", () => {
      const result = calculateTDEE({ ...baseMaleInput, sex: "unspecified" });
      // (10 × 80) + (6.25 × 180) - (5 × 25) - 78 = 1722, halfway between male (1805) and female (1639)
      expect(result.bmr).toBe(1722);
    });
  });

  describe("TDEE with activity multiplier", () => {
    it("applies sedentary multiplier (1.2)", () => {
      const result = calculateTDEE({ ...baseMaleInput, activityLevel: "sedentary" });
      // 1805 × 1.2 = 2166
      expect(result.tdee).toBe(2166);
    });

    it("applies moderate multiplier (1.55)", () => {
      const result = calculateTDEE(baseMaleInput);
      // 1805 × 1.55 = 2797.75 → 2798
      expect(result.tdee).toBe(2798);
    });

    it("applies very_active multiplier (1.9)", () => {
      const result = calculateTDEE({ ...baseMaleInput, activityLevel: "very_active" });
      // 1805 × 1.9 = 3429.5 → 3430
      expect(result.tdee).toBe(3430);
    });
  });

  describe("job type adjustment", () => {
    it("adds 0 for office", () => {
      const result = calculateTDEE(baseMaleInput);
      expect(result.targetCalories).toBe(result.tdee);
    });

    it("adds 100 for mixed", () => {
      const result = calculateTDEE({ ...baseMaleInput, jobType: "mixed" });
      expect(result.targetCalories).toBe(result.tdee + 100);
    });

    it("adds 200 for physical", () => {
      const result = calculateTDEE({ ...baseMaleInput, jobType: "physical" });
      expect(result.targetCalories).toBe(result.tdee + 200);
    });
  });

  describe("goal adjustment", () => {
    it("no adjustment for maintenance", () => {
      const result = calculateTDEE(baseMaleInput);
      expect(result.targetCalories).toBe(result.tdee);
    });

    it("subtracts 300 for light deficit", () => {
      const result = calculateTDEE({ ...baseMaleInput, goal: "deficit", deficitLevel: "light" });
      const maintenance = calculateTDEE(baseMaleInput);
      expect(result.targetCalories).toBe(maintenance.targetCalories - 300);
    });

    it("subtracts 500 for moderate deficit", () => {
      const result = calculateTDEE({ ...baseMaleInput, goal: "deficit", deficitLevel: "moderate" });
      const maintenance = calculateTDEE(baseMaleInput);
      expect(result.targetCalories).toBe(maintenance.targetCalories - 500);
    });

    it("adds 300 for light surplus", () => {
      const result = calculateTDEE({ ...baseMaleInput, goal: "surplus", surplusLevel: "light" });
      const maintenance = calculateTDEE(baseMaleInput);
      expect(result.targetCalories).toBe(maintenance.targetCalories + 300);
    });

    it("adds 500 for moderate surplus", () => {
      const result = calculateTDEE({ ...baseMaleInput, goal: "surplus", surplusLevel: "moderate" });
      const maintenance = calculateTDEE(baseMaleInput);
      expect(result.targetCalories).toBe(maintenance.targetCalories + 500);
    });

    it("defaults to light (-300) when deficit level not specified", () => {
      const result = calculateTDEE({ ...baseMaleInput, goal: "deficit" });
      const maintenance = calculateTDEE(baseMaleInput);
      expect(result.targetCalories).toBe(maintenance.targetCalories - 300);
    });
  });

  describe("macro distribution", () => {
    it("calculates protein as 2g per kg body weight", () => {
      const result = calculateTDEE(baseMaleInput);
      // 80kg × 2 = 160g
      expect(result.targetProtein).toBe(160);
    });

    it("calculates fat as 25% of target calories", () => {
      const result = calculateTDEE(baseMaleInput);
      // 2798 × 0.25 / 9 = 77.7 → 78
      expect(result.targetFat).toBe(Math.round((result.targetCalories * 0.25) / 9));
    });

    it("calculates carbs from remaining calories", () => {
      const result = calculateTDEE(baseMaleInput);
      // Carbs should be positive and reasonable
      expect(result.targetCarbs).toBeGreaterThan(0);
      // Carbs should be less than total calories / 4 (can't be more than all cals as carbs)
      expect(result.targetCarbs).toBeLessThan(result.targetCalories / 4);
    });

    it("all macros sum approximately to target calories", () => {
      const result = calculateTDEE(baseMaleInput);
      const totalCals = result.targetProtein * 4 + result.targetCarbs * 4 + result.targetFat * 9;
      // Allow small rounding difference (max 10 kcal)
      expect(Math.abs(totalCals - result.targetCalories)).toBeLessThanOrEqual(10);
    });
  });

  describe("full scenario", () => {
    it("calculates correctly for a male in moderate deficit with physical job", () => {
      const input: TDEEInput = {
        weight: 90,
        height: 175,
        age: 30,
        sex: "male",
        activityLevel: "active",
        jobType: "physical",
        goal: "deficit",
        deficitLevel: "moderate",
      };
      const result = calculateTDEE(input);

      // BMR: (10×90) + (6.25×175) - (5×30) + 5 = 900 + 1093.75 - 150 + 5 = 1848.75 → 1849
      expect(result.bmr).toBe(1849);

      // TDEE: 1848.75 × 1.725 = 3189.09 → 3189
      expect(result.tdee).toBe(3189);

      // Target: 3189 + 200 (physical) - 500 (moderate deficit) = 2889
      expect(result.targetCalories).toBe(2889);

      // Protein: 90 × 2 = 180g
      expect(result.targetProtein).toBe(180);

      expect(result.targetFat).toBeGreaterThan(0);
      expect(result.targetCarbs).toBeGreaterThan(0);
    });
  });

  describe("maintenanceCalories", () => {
    it("equals TDEE plus job adjustment, before the goal adjustment", () => {
      const base = calculateTDEE({ ...baseMaleInput, jobType: "mixed" });
      expect(base.maintenanceCalories).toBe(Math.round(base.tdee + 100));
      const deficit = calculateTDEE({ ...baseMaleInput, jobType: "mixed", goal: "deficit", deficitLevel: "light" });
      expect(deficit.maintenanceCalories).toBe(base.maintenanceCalories);
      expect(deficit.targetCalories).toBe(deficit.maintenanceCalories - 300);
    });
  });
});
