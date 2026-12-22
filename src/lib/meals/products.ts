import type { DetectedFood } from "@/lib/types";

/** A packaged product: values for ONE serving as printed on its label. */
export interface ProductInfo {
  name: string;
  servingGrams: number;
  unitName?: string | null;
  unitsPerServing?: number | null;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

/** How the user says how much they ate: 2 galletas, 1 porción, 30 g. */
export type AmountUnit = "unit" | "serving" | "grams";

const round1 = (n: number) => Math.round(n * 10) / 10;

export function hasUnits(product: ProductInfo): boolean {
  return Boolean(product.unitName) && (product.unitsPerServing ?? 0) > 0;
}

/** "galleta" → "galletas", "pan" → "panes", "nuez" → "nueces". */
export function pluralize(word: string, count: number): string {
  if (count === 1 || !word) return word;
  if (/[aeiouáéó]$/i.test(word)) return `${word}s`;
  if (/z$/i.test(word)) return `${word.slice(0, -1)}ces`;
  if (/s$/i.test(word)) return word;
  return `${word}es`;
}

const formatAmount = (n: number) => String(round1(n)).replace(".", ",");

/** Grams eaten for an amount in the chosen unit. */
export function gramsFor(product: ProductInfo, amount: number, unit: AmountUnit): number {
  if (unit === "grams") return amount;
  if (unit === "serving" || !hasUnits(product)) return amount * product.servingGrams;
  return (amount * product.servingGrams) / (product.unitsPerServing as number);
}

/** Human label of the amount: "2 galletas", "1 porción", "30 g". */
export function describeAmount(product: ProductInfo, amount: number, unit: AmountUnit): string {
  if (unit === "grams") return `${formatAmount(amount)} g`;
  if (unit === "serving" || !hasUnits(product)) {
    return `${formatAmount(amount)} ${amount === 1 ? "porción" : "porciones"}`;
  }
  return `${formatAmount(amount)} ${pluralize(product.unitName as string, amount)}`;
}

/** The food to log: the product's serving values scaled to what was eaten. */
export function productToFood(product: ProductInfo, amount: number, unit: AmountUnit): DetectedFood {
  const grams = gramsFor(product, amount, unit);
  const factor = product.servingGrams > 0 ? grams / product.servingGrams : 0;
  return {
    name: `${product.name} (${describeAmount(product, amount, unit)})`.slice(0, 60),
    grams: Math.round(grams),
    calories: Math.round(product.calories * factor),
    protein: round1(product.protein * factor),
    carbs: round1(product.carbs * factor),
    fat: round1(product.fat * factor),
  };
}

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/** Words that say nothing about which product it is. */
const STOPWORDS = new Set(["de", "del", "con", "sin", "la", "el", "los", "las", "y", "un", "una", "me", "comi", "sabor"]);

function words(text: string): string[] {
  return normalize(text)
    .split(/[^a-z0-9ñ]+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w) && !/^\d+$/.test(w));
}

/** Singular-ish stem so "galletas" matches "galleta". */
const stem = (w: string) => w.replace(/(es|s)$/, "");

/**
 * The user's products that the typed text refers to, best first: "2 galletas
 * festival" finds "Galletas Festival chocolate". A product matches when at
 * least one distinctive word of its name appears in the text.
 */
export function matchProducts<T extends ProductInfo>(products: readonly T[], text: string): T[] {
  const typed = new Set(words(text).map(stem));
  if (typed.size === 0) return [];
  return products
    .map((product) => {
      const nameWords = words(product.name).map(stem);
      const hits = nameWords.filter((w) => typed.has(w)).length;
      return { product, score: nameWords.length ? hits / nameWords.length + hits : 0 };
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((m) => m.product);
}

const WORD_AMOUNTS: Record<string, number> = { medio: 0.5, media: 0.5, un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6 };

/** The first amount in the text: "2 galletas" → 2, "1/2 paquete" → 0.5, "media" → 0.5. */
export function parseAmount(text: string): number | null {
  const fraction = text.match(/(\d+)\s*\/\s*(\d+)/);
  if (fraction && Number(fraction[2]) > 0) return Number(fraction[1]) / Number(fraction[2]);
  const number = text.match(/\d+(?:[.,]\d+)?/);
  if (number) return Number(number[0].replace(",", "."));
  for (const word of normalize(text).split(/\s+/)) {
    if (word in WORD_AMOUNTS) return WORD_AMOUNTS[word];
  }
  return null;
}
