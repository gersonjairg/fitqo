import type { DetectedFood } from "@/lib/types";
import { parseFoods } from "./foods";

/** The parts of a saved Meal needed to rank foods. */
export interface MealFoodsSource {
  date: string;
  time?: string | null;
  wasCorrected?: boolean | null;
  detectedFoods?: unknown;
  correctedFoods?: unknown;
}

/** "Huevos Revueltos " and "huevos revueltos" are the same food. */
function foodKey(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

/**
 * The user's most logged foods, most frequent first (ties: most recent first),
 * each with the values from its latest log. Used for one-tap "add again".
 */
export function frequentFoods(meals: readonly MealFoodsSource[], limit = 12): DetectedFood[] {
  const sorted = [...meals].sort((a, b) =>
    `${b.date} ${b.time ?? ""}`.localeCompare(`${a.date} ${a.time ?? ""}`),
  );
  const stats = new Map<string, { food: DetectedFood; count: number; order: number }>();
  sorted.forEach((meal, order) => {
    const foods = parseFoods(meal.wasCorrected ? meal.correctedFoods : meal.detectedFoods);
    for (const food of foods) {
      const key = foodKey(food.name);
      const seen = stats.get(key);
      if (seen) seen.count += 1;
      else stats.set(key, { food, count: 1, order });
    }
  });
  return [...stats.values()]
    .sort((a, b) => b.count - a.count || a.order - b.order)
    .slice(0, limit)
    .map((s) => s.food);
}
