import { describe, expect, it } from "vitest";
import {
  INITIAL_DATA,
  type OnboardingData,
  getNextStep,
  getPrevStep,
  getProgress,
  getSteps,
  isStepValid,
} from "./steps";

const base = (over: Partial<OnboardingData> = {}): OnboardingData => ({ ...INITIAL_DATA, ...over });

describe("getSteps", () => {
  it("asks name first and goal last for maintenance", () => {
    expect(getSteps(base({ goal: "maintenance" }))).toEqual([
      "name", "sex", "age", "height", "weight", "activity", "training", "job", "goal",
    ]);
  });

  it("adds the level step only for deficit or surplus", () => {
    expect(getSteps(base({ goal: "deficit" })).at(-1)).toBe("level");
    expect(getSteps(base({ goal: "surplus" })).at(-1)).toBe("level");
    expect(getSteps(base({ goal: "" }))).not.toContain("level");
  });
});

describe("navigation", () => {
  it("moves forward/back and ends with null", () => {
    const d = base({ goal: "maintenance" });
    expect(getNextStep("name", d)).toBe("sex");
    expect(getNextStep("goal", d)).toBeNull();
    expect(getNextStep("goal", base({ goal: "deficit" }))).toBe("level");
    expect(getPrevStep("name", d)).toBeNull();
    expect(getPrevStep("age", d)).toBe("sex");
  });

  it("progress grows with the step and is 1 on results", () => {
    const d = base({ goal: "maintenance" });
    expect(getProgress("name", d)).toBe(0);
    expect(getProgress("age", d)).toBeGreaterThan(getProgress("sex", d));
    expect(getProgress(null, d)).toBe(1);
  });
});

describe("isStepValid", () => {
  it("requires a non-blank name", () => {
    expect(isStepValid("name", base({ name: "  " }))).toBe(false);
    expect(isStepValid("name", base({ name: "Ana" }))).toBe(true);
  });

  it("validates number ranges", () => {
    expect(isStepValid("age", base({ age: 13 }))).toBe(false);
    expect(isStepValid("age", base({ age: 30 }))).toBe(true);
    expect(isStepValid("height", base({ height: 170 }))).toBe(true);
    expect(isStepValid("height", base({ height: 90 }))).toBe(false);
    expect(isStepValid("weight", base({ weight: "" }))).toBe(false);
    expect(isStepValid("weight", base({ weight: 72.5 }))).toBe(true);
  });

  it("validates choices", () => {
    expect(isStepValid("sex", base())).toBe(false);
    expect(isStepValid("sex", base({ sex: "female" }))).toBe(true);
    expect(isStepValid("activity", base({ activityLevel: "light" }))).toBe(true);
    expect(isStepValid("job", base())).toBe(false);
    expect(isStepValid("goal", base({ goal: "surplus" }))).toBe(true);
  });

  it("level is valid only with deficit/surplus goals", () => {
    expect(isStepValid("level", base({ goal: "maintenance" }))).toBe(false);
    expect(isStepValid("level", base({ goal: "deficit" }))).toBe(true);
  });
});
