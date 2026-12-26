import type { Sex } from "@/lib/types";
import { RANGES, isInRange } from "@/lib/utils/number-input";

export type StepId =
  | "name"
  | "sex"
  | "age"
  | "height"
  | "weight"
  | "activity"
  | "training"
  | "job"
  | "goal"
  | "level";

export interface OnboardingData {
  name: string;
  age: number | "";
  sex: Sex | "";
  weight: number | "";
  height: number | "";
  activityLevel: "" | "sedentary" | "light" | "moderate" | "active" | "very_active";
  jobType: "" | "office" | "mixed" | "physical";
  goal: "" | "deficit" | "maintenance" | "surplus";
  deficitLevel: "light" | "moderate";
  surplusLevel: "light" | "moderate";
  /** Weekly workout goal (days), for the workout streak. */
  workoutGoal: number | "";
}

export const INITIAL_DATA: OnboardingData = {
  name: "",
  age: "",
  sex: "",
  weight: "",
  height: "",
  activityLevel: "",
  jobType: "",
  goal: "",
  deficitLevel: "light",
  surplusLevel: "light",
  workoutGoal: "",
};

const BASE_ORDER: StepId[] = [
  "name",
  "sex",
  "age",
  "height",
  "weight",
  "activity",
  "training",
  "job",
  "goal",
];

/** Ordered question steps for the current answers ("level" only for deficit/surplus). */
export function getSteps(data: Pick<OnboardingData, "goal">): StepId[] {
  return data.goal === "deficit" || data.goal === "surplus"
    ? [...BASE_ORDER, "level"]
    : BASE_ORDER;
}

export function isStepValid(step: StepId, data: OnboardingData): boolean {
  switch (step) {
    case "name":
      return data.name.trim().length > 0;
    case "sex":
      return data.sex !== "";
    case "age":
      return isInRange(data.age, RANGES.age);
    case "height":
      return isInRange(data.height, RANGES.height);
    case "weight":
      return isInRange(data.weight, RANGES.weight);
    case "activity":
      return data.activityLevel !== "";
    case "training":
      return data.workoutGoal !== "";
    case "job":
      return data.jobType !== "";
    case "goal":
      return data.goal !== "";
    case "level":
      return data.goal === "deficit" || data.goal === "surplus";
  }
}

/** Next step after `current`, or null when the questions are finished. */
export function getNextStep(current: StepId, data: OnboardingData): StepId | null {
  const steps = getSteps(data);
  return steps[steps.indexOf(current) + 1] ?? null;
}

/** Previous step, or null on the first screen. */
export function getPrevStep(current: StepId, data: OnboardingData): StepId | null {
  const steps = getSteps(data);
  const i = steps.indexOf(current);
  return i > 0 ? steps[i - 1] : null;
}

/** Progress in [0, 1]; `current` null means the results screen. */
export function getProgress(current: StepId | null, data: OnboardingData): number {
  if (current === null) return 1;
  const steps = getSteps(data);
  return Math.max(0, steps.indexOf(current)) / steps.length;
}
