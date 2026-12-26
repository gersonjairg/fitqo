/**
 * Tape measurements (cm) recorded with the weight: waist, neck and hips (the
 * widest part of the glutes), what the US Navy body-fat estimate uses.
 */
export const MEASUREMENTS = [
  { key: "waist", label: "Cintura", hint: "A la altura del ombligo, sin apretar" },
  { key: "neck", label: "Cuello", hint: "Justo debajo de la nuez" },
  { key: "hips", label: "Cadera", hint: "En la parte más ancha de los glúteos" },
] as const;

export type MeasurementKey = (typeof MEASUREMENTS)[number]["key"];

export type MetabolicSex = "male" | "female";

/**
 * The measurements in the order that matters for each metabolic profile; the
 * hips are called "Glúteo" for men (same tape position, more familiar word).
 */
export function measurementsFor(sex: MetabolicSex | null | undefined): { key: MeasurementKey; label: string; hint: string }[] {
  const [waist, neck, hips] = MEASUREMENTS;
  return sex === "female" ? [waist, hips, neck] : [waist, neck, { ...hips, label: "Glúteo" }];
}

export const PHOTO_ANGLES = [
  { key: "photoFront", label: "Frente" },
  { key: "photoBack", label: "Espalda" },
  { key: "photoLeft", label: "Izquierda" },
  { key: "photoRight", label: "Derecha" },
] as const;

export type PhotoAngle = (typeof PHOTO_ANGLES)[number]["key"];

export type BodyEntry = {
  id: string;
  date: string; // YYYY-MM-DD
  weight: number;
  notes?: string | null;
} & Partial<Record<MeasurementKey, number | null>> &
  Partial<Record<PhotoAngle, string | null>>;

const DAY_MS = 86_400_000;

/** Days since 1970 for a YYYY-MM-DD date (timezone-free). */
export function dayNumber(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / DAY_MS;
}

export function sortByDate<T extends { date: string }>(entries: T[]): T[] {
  return [...entries].sort((a, b) => a.date.localeCompare(b.date));
}

export type Range = "1m" | "3m" | "all";

export const RANGE_DAYS: Record<Exclude<Range, "all">, number> = { "1m": 30, "3m": 90 };

/** Entries within the range ending today (sorted). */
export function inRange<T extends { date: string }>(entries: T[], range: Range, today: string): T[] {
  const sorted = sortByDate(entries);
  if (range === "all") return sorted;
  const from = dayNumber(today) - RANGE_DAYS[range];
  return sorted.filter((e) => dayNumber(e.date) >= from);
}

export type Trend = { direction: "down" | "up" | "stable"; kgPerWeek: number };

/** Below this change per week the weight counts as stable (normal daily noise). */
export const STABLE_KG_PER_WEEK = 0.1;

/**
 * Weight trend over the last 4 weeks: least-squares slope, in kg per week.
 * Needs at least 2 weigh-ins at least 7 days apart; otherwise null.
 */
export function weightTrend(entries: BodyEntry[], today: string): Trend | null {
  const from = dayNumber(today) - 28;
  const points = sortByDate(entries)
    .filter((e) => dayNumber(e.date) >= from)
    .map((e) => ({ x: dayNumber(e.date), y: e.weight }));
  if (points.length < 2 || points[points.length - 1].x - points[0].x < 7) return null;
  const n = points.length;
  const mx = points.reduce((a, p) => a + p.x, 0) / n;
  const my = points.reduce((a, p) => a + p.y, 0) / n;
  const sxx = points.reduce((a, p) => a + (p.x - mx) ** 2, 0);
  const sxy = points.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0);
  const kgPerWeek = Math.round((sxy / sxx) * 7 * 100) / 100;
  const direction = Math.abs(kgPerWeek) < STABLE_KG_PER_WEEK ? "stable" : kgPerWeek < 0 ? "down" : "up";
  return { direction, kgPerWeek };
}

/** First and last recorded value of a field, and the change between them. */
export function change(
  entries: BodyEntry[],
  pick: (e: BodyEntry) => number | null | undefined,
): { first: number; last: number; delta: number; count: number } | null {
  const values = sortByDate(entries)
    .map(pick)
    .filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  if (values.length === 0) return null;
  const first = values[0];
  const last = values[values.length - 1];
  return { first, last, delta: Math.round((last - first) * 10) / 10, count: values.length };
}

/** "+1.5", "−0.3", "0": signed with a real minus sign, one decimal at most. */
export function signed(n: number): string {
  const rounded = Math.round(n * 10) / 10;
  if (rounded === 0) return "0";
  const text = Math.abs(rounded).toLocaleString("es-MX", { maximumFractionDigits: 1 });
  return `${rounded > 0 ? "+" : "−"}${text}`;
}

/** Rounded y-axis bounds with a little headroom, at least `minSpan` wide. */
export function niceDomain(values: number[], minSpan = 2): [number, number] {
  if (values.length === 0) return [0, minSpan];
  let lo = Math.min(...values);
  let hi = Math.max(...values);
  if (hi - lo < minSpan) {
    const mid = (hi + lo) / 2;
    lo = mid - minSpan / 2;
    hi = mid + minSpan / 2;
  }
  const pad = (hi - lo) * 0.1;
  return [Math.floor(lo - pad), Math.ceil(hi + pad)];
}

/** Entries that have at least one progress photo (sorted, newest last). */
export function withPhotos(entries: BodyEntry[]): BodyEntry[] {
  return sortByDate(entries).filter((e) => PHOTO_ANGLES.some((a) => e[a.key]));
}
