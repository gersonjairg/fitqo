import type { DetectedFood } from "@/lib/types";

export interface MacroTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/**
 * Change a food's portion, scaling calories and macros proportionally.
 * A food with 0 g has no per-gram reference, so only the grams change.
 */
export function scaleFood(food: DetectedFood, grams: number): DetectedFood {
  const newGrams = Math.max(0, Math.round(grams));
  if (food.grams <= 0) return { ...food, grams: newGrams };
  const factor = newGrams / food.grams;
  return {
    ...food,
    grams: newGrams,
    calories: Math.round(food.calories * factor),
    protein: round1(food.protein * factor),
    carbs: round1(food.carbs * factor),
    fat: round1(food.fat * factor),
  };
}

/** Sum of a list of foods: whole calories, macros to one decimal. */
export function sumFoods(foods: readonly DetectedFood[]): MacroTotals {
  const total = foods.reduce(
    (acc, f) => ({
      calories: acc.calories + f.calories,
      protein: acc.protein + f.protein,
      carbs: acc.carbs + f.carbs,
      fat: acc.fat + f.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
  return {
    calories: Math.round(total.calories),
    protein: round1(total.protein),
    carbs: round1(total.carbs),
    fat: round1(total.fat),
  };
}

/** Whether the user changed the AI's list (any edit, addition or removal). */
export function foodsChanged(
  original: readonly DetectedFood[],
  current: readonly DetectedFood[],
): boolean {
  if (original.length !== current.length) return true;
  return original.some((food, i) => {
    const other = current[i];
    return (
      food.name !== other.name ||
      food.grams !== other.grams ||
      food.calories !== other.calories ||
      food.protein !== other.protein ||
      food.carbs !== other.carbs ||
      food.fat !== other.fat
    );
  });
}

/**
 * Read a stored foods list (a Meal's `detectedFoods` / `correctedFoods`).
 * The API returns JSON fields as a string, sometimes double-encoded; anything
 * unexpected becomes an empty list rather than an error.
 */
export function parseFoods(value: unknown): DetectedFood[] {
  let data = value;
  for (let i = 0; i < 2 && typeof data === "string"; i++) {
    try {
      data = JSON.parse(data);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(data)) return [];
  return data
    .filter((f): f is Record<string, unknown> => typeof f === "object" && f !== null)
    .map((f) => ({
      name: String(f.name ?? ""),
      grams: Number(f.grams) || 0,
      calories: Number(f.calories) || 0,
      protein: Number(f.protein) || 0,
      carbs: Number(f.carbs) || 0,
      fat: Number(f.fat) || 0,
    }))
    .filter((f) => f.name.length > 0);
}
