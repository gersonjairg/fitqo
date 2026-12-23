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

/** "13:41:01" → "1:41 pm" (12-hour, the app's format); empty when missing. */
export function shortTime(time: string | null | undefined): string {
  if (!time) return "";
  const hours = Number(time.slice(0, 2));
  const minutes = time.slice(3, 5);
  return `${hours % 12 || 12}:${minutes} ${hours < 12 ? "am" : "pm"}`;
}
