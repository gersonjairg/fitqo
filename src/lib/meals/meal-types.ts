import { Apple, Coffee, type LucideIcon, Moon, Salad, Utensils } from "lucide-react";
import type { Tone } from "@/components/shared/IconTile";

type MealTypeDisplay = { label: string; icon: LucideIcon; tone: Tone };

/** Spanish label, icon and color for each meal type (selector, dashboard rows, meal detail). */
export const MEAL_TYPE_INFO: Record<string, MealTypeDisplay> = {
  breakfast: { label: "Desayuno", icon: Coffee, tone: "amber" },
  lunch: { label: "Almuerzo", icon: Salad, tone: "lime" },
  dinner: { label: "Cena", icon: Moon, tone: "indigo" },
  snack: { label: "Snack", icon: Apple, tone: "rose" },
};

const FALLBACK: MealTypeDisplay = { label: "Comida", icon: Utensils, tone: "zinc" };

export function mealTypeInfo(type: string | null | undefined) {
  return MEAL_TYPE_INFO[type ?? ""] ?? FALLBACK;
}

/** "13:41:01" → "1:41 pm" (12-hour, the app's format); empty when missing. */
export function shortTime(time: string | null | undefined): string {
  if (!time) return "";
  const hours = Number(time.slice(0, 2));
  const minutes = time.slice(3, 5);
  return `${hours % 12 || 12}:${minutes} ${hours < 12 ? "am" : "pm"}`;
}
