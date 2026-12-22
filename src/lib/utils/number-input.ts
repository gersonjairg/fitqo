export interface NumberRange {
  min: number;
  max: number;
}

export const RANGES = {
  age: { min: 14, max: 100 },
  weight: { min: 30, max: 300 },
  height: { min: 100, max: 250 },
} as const satisfies Record<string, NumberRange>;

/**
 * Strip invalid characters from raw text input.
 * Integer mode keeps digits only. Decimal mode accepts "," or "." as the
 * separator (normalised to "."), allows a single separator and one decimal.
 */
export function sanitizeNumberText(raw: string, decimal: boolean): string {
  if (!decimal) return raw.replace(/\D/g, "").slice(0, 4);
  const cleaned = raw.replace(/,/g, ".").replace(/[^\d.]/g, "");
  const firstDot = cleaned.indexOf(".");
  if (firstDot === -1) return cleaned.slice(0, 4);
  const intPart = cleaned.slice(0, firstDot).slice(0, 4);
  const decPart = cleaned.slice(firstDot + 1).replace(/\./g, "").slice(0, 1);
  return `${intPart}.${decPart}`;
}

/** Parse sanitized text into a number, or "" when empty/unparseable. */
export function parseNumberText(text: string): number | "" {
  if (text === "" || text === ".") return "";
  const n = Number(text);
  return Number.isFinite(n) ? n : "";
}

export function isInRange(value: number | "", range: NumberRange): value is number {
  return value !== "" && value >= range.min && value <= range.max;
}

export function clamp(value: number, range: NumberRange): number {
  return Math.min(range.max, Math.max(range.min, value));
}

/**
 * Apply a stepper delta. From an empty value, start at the range minimum
 * (for +) or stay at the minimum (for −). Result is clamped and rounded to
 * one decimal to avoid float drift (e.g. 70.1 + 0.5).
 */
export function stepValue(
  value: number | "",
  delta: number,
  range: NumberRange,
): number {
  const base = value === "" ? range.min - delta : value;
  const next = Math.round((base + delta) * 10) / 10;
  return clamp(next, range);
}

/** Format a number for display in the text field. */
export function formatNumberText(value: number | ""): string {
  return value === "" ? "" : String(value);
}
