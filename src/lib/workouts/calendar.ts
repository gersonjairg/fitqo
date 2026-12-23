import { localDateString } from "@/lib/utils/date";

/** A month as YYYY + 0-based month index (like Date). */
export interface YearMonth {
  year: number;
  month: number;
}

export function currentMonth(now: Date = new Date()): YearMonth {
  return { year: now.getFullYear(), month: now.getMonth() };
}

export function addMonths({ year, month }: YearMonth, delta: number): YearMonth {
  const d = new Date(year, month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}

export function sameMonth(a: YearMonth, b: YearMonth): boolean {
  return a.year === b.year && a.month === b.month;
}

/** First and last local dates of the month, as YYYY-MM-DD. */
export function monthRange({ year, month }: YearMonth): { start: string; end: string } {
  return {
    start: localDateString(new Date(year, month, 1)),
    end: localDateString(new Date(year, month + 1, 0)),
  };
}

/** "Diciembre 2026". */
export function monthLabel({ year, month }: YearMonth): string {
  const label = new Date(year, month, 1).toLocaleDateString("es-MX", { month: "long", year: "numeric" });
  return (label.charAt(0).toUpperCase() + label.slice(1)).replace(" de ", " ");
}

/** Monday-first weekday initials (Spanish convention). */
export const WEEKDAY_INITIALS = ["L", "M", "X", "J", "V", "S", "D"];

/**
 * The month's days as weeks of 7 cells, Monday first; null pads the days that
 * belong to the previous or next month.
 */
export function monthGrid({ year, month }: YearMonth): (string | null)[][] {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // getDay(): 0 = Sunday. Shift so Monday = 0.
  const lead = (new Date(year, month, 1).getDay() + 6) % 7;
  const cells: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(localDateString(new Date(year, month, day)));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** Group records by their date, each day sorted by time (latest first). */
export function groupByDate<T extends { date: string; time?: string | null }>(
  items: readonly T[],
): Map<string, T[]> {
  const byDate = new Map<string, T[]>();
  for (const item of items) {
    const list = byDate.get(item.date) ?? [];
    list.push(item);
    byDate.set(item.date, list);
  }
  for (const list of byDate.values()) {
    list.sort((a, b) => (b.time ?? "").localeCompare(a.time ?? ""));
  }
  return byDate;
}

/** "2026-12-22" → "Martes 22 de diciembre". */
export function dayLabel(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const label = new Date(y, m - 1, d).toLocaleDateString("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return (label.charAt(0).toUpperCase() + label.slice(1)).replace(",", "");
}

/** Day of the month of a YYYY-MM-DD date. */
export function dayOfMonth(date: string): number {
  return Number(date.slice(8, 10));
}
