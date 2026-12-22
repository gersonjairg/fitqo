import { uploadData } from "aws-amplify/storage";
import type { DetectedFood, MealType } from "@/lib/types";
import { foodsChanged, sumFoods } from "@/lib/meals/foods";
import type { PreparedPhoto } from "@/lib/meals/image";
import { localDateString } from "@/lib/utils/date";
import { getDataClient } from "./profile";

export interface MealAnalysisResult {
  isFood: boolean;
  foods: DetectedFood[];
}

/** The AI provider's quota is exhausted: the user should retry later. */
export class AnalysisRateLimitedError extends Error {
  constructor() {
    super("AI_RATE_LIMITED");
    this.name = "AnalysisRateLimitedError";
  }
}

/** Send a prepared photo to the analyzeMeal query (Lambda + AI provider). */
export async function analyzeMealPhoto(photo: PreparedPhoto): Promise<MealAnalysisResult> {
  const { data, errors } = await getDataClient().queries.analyzeMeal({
    imageBase64: photo.base64,
    mimeType: photo.mimeType,
  });
  if (errors?.some((e) => e.message.includes("AI_RATE_LIMITED"))) {
    throw new AnalysisRateLimitedError();
  }
  if (errors?.length || !data) {
    throw new Error(errors?.[0]?.message ?? "Meal analysis failed");
  }
  return {
    isFood: data.isFood,
    foods: data.foods.map((f) => ({
      name: f.name,
      grams: f.grams,
      calories: f.calories,
      protein: f.protein,
      carbs: f.carbs,
      fat: f.fat,
    })),
  };
}

export interface SaveMealInput {
  mealType: MealType;
  photo?: PreparedPhoto;
  /** What the AI returned (empty for manual entry). */
  aiFoods: DetectedFood[];
  /** What the user confirmed. */
  foods: DetectedFood[];
}

/** Current local time as HH:MM:SS (AWSTime). */
function localTimeString(date: Date): string {
  return [date.getHours(), date.getMinutes(), date.getSeconds()]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}

/** Upload the photo (if any) to S3 and create the Meal record. */
export async function saveMeal({ mealType, photo, aiFoods, foods }: SaveMealInput): Promise<void> {
  let photoKey: string | undefined;
  if (photo) {
    const id = crypto.randomUUID();
    const { path } = await uploadData({
      path: ({ identityId }) => `meal-photos/${identityId}/${id}.jpg`,
      data: photo.blob,
      options: { contentType: photo.mimeType },
    }).result;
    photoKey = path;
  }

  const manual = aiFoods.length === 0;
  const original = manual ? foods : aiFoods;
  const totals = sumFoods(original);
  const finals = sumFoods(foods);
  const corrected = !manual && foodsChanged(aiFoods, foods);
  const now = new Date();

  const { errors } = await getDataClient().models.Meal.create({
    mealType,
    date: localDateString(now),
    time: localTimeString(now),
    photoKey,
    detectedFoods: JSON.stringify(original),
    totalCalories: totals.calories,
    totalProtein: totals.protein,
    totalCarbs: totals.carbs,
    totalFat: totals.fat,
    wasCorrected: corrected,
    correctedFoods: corrected ? JSON.stringify(foods) : undefined,
    finalCalories: finals.calories,
    finalProtein: finals.protein,
    finalCarbs: finals.carbs,
    finalFat: finals.fat,
  });
  if (errors?.length) throw new Error(errors[0].message);
}
