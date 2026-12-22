/** Spanish label and emoji for each meal type (dashboard rows, meal detail). */
export const MEAL_TYPE_INFO: Record<string, { label: string; emoji: string }> = {
  breakfast: { label: "Desayuno", emoji: "🍳" },
  lunch: { label: "Almuerzo", emoji: "🥗" },
  dinner: { label: "Cena", emoji: "🍽️" },
  snack: { label: "Snack", emoji: "🍌" },
};

const FALLBACK = { label: "Comida", emoji: "🍽️" };

export function mealTypeInfo(type: string | null | undefined) {
  return MEAL_TYPE_INFO[type ?? ""] ?? FALLBACK;
}

/** "13:41:01" → "13:41"; empty when missing. */
export function shortTime(time: string | null | undefined): string {
  return time ? time.slice(0, 5) : "";
}
