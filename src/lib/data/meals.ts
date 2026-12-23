import { getUrl, remove, uploadData } from "aws-amplify/storage";
import type { DetectedFood, MealType } from "@/lib/types";
import { foodsChanged, parseFoods, sumFoods } from "@/lib/meals/foods";
import type { PreparedPhoto } from "@/lib/meals/image";
import { localDateString } from "@/lib/utils/date";
import { getDataClient, getOwnerId, listAll } from "./profile";
import { frequentFoods } from "@/lib/meals/frequent";
import type { Meal } from "./today";

export interface MealAnalysisResult {
  isFood: boolean;
  foods: DetectedFood[];
}

/** The user used today's AI requests (limit set in the analyze-meal Lambda). */
export class AiDailyLimitError extends Error {
  constructor() {
    super("AI_DAILY_LIMIT");
    this.name = "AiDailyLimitError";
  }
}

/** Same daily cap as the Lambda, shown in messages. */
export const DAILY_AI_LIMIT = 25;

/** Map the AI queries' stable error codes to typed errors. */
export function throwAiError(errors: readonly { message: string }[] | undefined): void {
  if (errors?.some((e) => e.message.includes("AI_DAILY_LIMIT"))) throw new AiDailyLimitError();
  if (errors?.some((e) => e.message.includes("AI_RATE_LIMITED"))) throw new AnalysisRateLimitedError();
}

/** Spanish message for an AI request that failed. */
export function aiErrorMessage(error: unknown): string {
  if (error instanceof AiDailyLimitError) {
    return `Usaste tus ${DAILY_AI_LIMIT} análisis con IA de hoy. Mañana se renuevan; mientras tanto agrega alimentos desde tus productos, tus frecuentes o a mano.`;
  }
  if (error instanceof AnalysisRateLimitedError) {
    return "La IA está saturada en este momento. Intenta en unos segundos o agrégalo a mano.";
  }
  return "No pudimos completar el análisis. Revisa tu conexión e intenta de nuevo.";
}

/** The AI provider's quota is exhausted: the user should retry later. */
export class AnalysisRateLimitedError extends Error {
  constructor() {
    super("AI_RATE_LIMITED");
    this.name = "AnalysisRateLimitedError";
  }
}

type AnalysisResponse = {
  data?: { isFood: boolean; foods: DetectedFood[] } | null;
  errors?: readonly { message: string }[];
};

/** Shared by both AI queries: map errors and keep only the food fields. */
function toAnalysis({ data, errors }: AnalysisResponse): MealAnalysisResult {
  throwAiError(errors);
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

/** Send a prepared photo to the analyzeMeal query (Lambda + AI provider). */
export async function analyzeMealPhoto(photo: PreparedPhoto): Promise<MealAnalysisResult> {
  return toAnalysis(
    await getDataClient().queries.analyzeMeal({
      imageBase64: photo.base64,
      mimeType: photo.mimeType,
    }),
  );
}

/** Estimate foods from what the user typed ("2 tazas de arroz blanco"). */
export async function estimateFoods(description: string): Promise<MealAnalysisResult> {
  return toAnalysis(await getDataClient().queries.estimateFoods({ description }));
}

// ---------------------------------------------------------------------------
// Frequent foods: the user's own history, for one-tap "add again".
// ---------------------------------------------------------------------------

const FREQUENT_DAYS = 60;
let frequentCache: Promise<DetectedFood[]> | null = null;

/** The user's most logged foods in the last two months (cached per session). */
export function getFrequentFoods(): Promise<DetectedFood[]> {
  if (!frequentCache) {
    const since = new Date();
    since.setDate(since.getDate() - FREQUENT_DAYS);
    const models = getDataClient().models;
    frequentCache = getOwnerId()
      .then((owner) =>
        listAll((nextToken) =>
          models.Meal.listMealsByOwnerAndDate({ owner, date: { ge: localDateString(since) } }, { nextToken }),
        ),
      )
      .then((meals) => frequentFoods(meals))
      .catch((error) => {
        frequentCache = null; // retry next time
        throw error;
      });
  }
  return frequentCache;
}

/** Call after saving, editing or deleting a meal. */
function invalidateFrequentFoods() {
  frequentCache = null;
}

export interface SaveMealInput {
  mealType: MealType;
  photo?: PreparedPhoto;
  /** What the AI returned (empty for manual entry). */
  aiFoods: DetectedFood[];
  /** What the user confirmed. */
  foods: DetectedFood[];
  /** When it was eaten (time "HH:MM", null = now); default: now. */
  when?: { date: string; time: string | null };
}

/** Current local time as HH:MM:SS (AWSTime). */
function localTimeString(date: Date): string {
  return [date.getHours(), date.getMinutes(), date.getSeconds()]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}

/** Upload the photo (if any) to S3 and create the Meal record. */
export async function saveMeal({ mealType, photo, aiFoods, foods, when }: SaveMealInput): Promise<void> {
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
    date: when?.date ?? localDateString(now),
    time: when?.time ? `${when.time}:00` : localTimeString(now),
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
  invalidateFrequentFoods();
}

/** A saved meal, with its foods parsed and the photo resolved to a URL. */
export interface SavedMeal {
  meal: Meal;
  /** What the AI detected (or the manual foods). */
  originalFoods: DetectedFood[];
  /** What counts now: the corrected foods if any, else the original ones. */
  foods: DetectedFood[];
  photoUrl: string | null;
}

/** Load one meal by id; null when it does not exist (or is not the user's). */
export async function getMeal(id: string): Promise<SavedMeal | null> {
  const { data: meal, errors } = await getDataClient().models.Meal.get({ id });
  if (errors?.length) throw new Error(errors[0].message);
  if (!meal) return null;

  const originalFoods = parseFoods(meal.detectedFoods);
  const corrected = meal.wasCorrected ? parseFoods(meal.correctedFoods) : [];
  let photoUrl: string | null = null;
  if (meal.photoKey) {
    // A missing photo should not hide the meal itself.
    photoUrl = await getUrl({ path: meal.photoKey, options: { expiresIn: 3600 } })
      .then(({ url }) => url.toString())
      .catch(() => null);
  }
  return {
    meal,
    originalFoods,
    foods: corrected.length > 0 ? corrected : originalFoods,
    photoUrl,
  };
}

/**
 * Save edits to a meal. For a photo meal the AI's foods stay as they were and
 * the edits go to correctedFoods (so AI accuracy can be measured later); a
 * manual meal has no AI answer, so its foods are simply replaced.
 */
export async function updateMeal(
  saved: SavedMeal,
  {
    mealType,
    foods,
    when,
  }: { mealType: MealType; foods: DetectedFood[]; when?: { date: string; time: string | null } },
): Promise<void> {
  const finals = sumFoods(foods);
  const fromPhoto = Boolean(saved.meal.photoKey);
  const corrected = fromPhoto && foodsChanged(saved.originalFoods, foods);
  const original = fromPhoto
    ? {}
    : {
        detectedFoods: JSON.stringify(foods),
        totalCalories: finals.calories,
        totalProtein: finals.protein,
        totalCarbs: finals.carbs,
        totalFat: finals.fat,
      };

  const { errors } = await getDataClient().models.Meal.update({
    id: saved.meal.id,
    mealType,
    ...(when ? { date: when.date, time: when.time ? `${when.time}:00` : localTimeString(new Date()) } : {}),
    ...original,
    wasCorrected: corrected,
    correctedFoods: corrected ? JSON.stringify(foods) : null,
    finalCalories: finals.calories,
    finalProtein: finals.protein,
    finalCarbs: finals.carbs,
    finalFat: finals.fat,
  });
  if (errors?.length) throw new Error(errors[0].message);
  invalidateFrequentFoods();
}

/** Delete the meal record, then its photo (a leftover photo is harmless). */
export async function deleteMeal(meal: Meal): Promise<void> {
  const { errors } = await getDataClient().models.Meal.delete({ id: meal.id });
  if (errors?.length) throw new Error(errors[0].message);
  invalidateFrequentFoods();
  if (meal.photoKey) await remove({ path: meal.photoKey }).catch(() => undefined);
}
