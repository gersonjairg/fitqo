/**
 * Streaks, computed from the user's history (no stored counters, so editing,
 * deleting or back-dating a meal or workout can never leave them out of sync).
 *
 * - Nutrition (the main streak, days): a day counts when calories are within
 *   ±10% of the target and protein is at least 90% of it. Every 7 days in a
 *   row earn a streak freeze ("protector", max 2): a missed day uses one and
 *   the streak goes on (the day itself doesn't add to the count).
 * - Workout (weeks): consecutive Monday–Sunday weeks reaching the weekly goal
 *   in force that week (see goals.ts), so rest days don't break it.
 *
 * Today and the current week are still in progress: they extend a streak once
 * done, but not being done yet never breaks it.
 */

export const CALORIE_MARGIN = 0.1;
export const MIN_PROTEIN_RATIO = 0.9;
/** A freeze is earned every FREEZE_EVERY days in a row... */
export const FREEZE_EVERY = 7;
/** ...up to this many held at once. */
export const MAX_FREEZES = 2;

export const DAY_MILESTONES = [7, 14, 30, 60, 90, 180, 365];
export const WEEK_MILESTONES = [4, 8, 12, 26, 52];

export interface DayTotals {
  calories: number;
  protein: number;
}

export interface Targets {
  calories: number;
  protein: number;
}

// ---------------------------------------------------------------------------
// Dates (YYYY-MM-DD, calendar arithmetic in UTC so DST never shifts a day)
// ---------------------------------------------------------------------------

function toUtc(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function fromUtc(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

export function addDays(date: string, days: number): string {
  return fromUtc(toUtc(date) + days * 86_400_000);
}

/** Monday of the date's week. */
export function weekStart(date: string): string {
  const day = new Date(toUtc(date)).getUTCDay(); // 0 = Sunday
  return addDays(date, -((day + 6) % 7));
}

// ---------------------------------------------------------------------------
// Nutrition (days)
// ---------------------------------------------------------------------------

export type DayStatus =
  /** On target. */
  | "done"
  /** Not on target yet, still reachable (under the calorie range or low protein). */
  | "pending"
  /** Above the calorie range: the day can't count anymore. */
  | "over";

export function dayStatus(totals: DayTotals | undefined, targets: Targets): DayStatus {
  if (targets.calories <= 0) return "pending";
  const calories = totals?.calories ?? 0;
  const protein = totals?.protein ?? 0;
  if (calories > targets.calories * (1 + CALORIE_MARGIN)) return "over";
  const caloriesOk = calories >= targets.calories * (1 - CALORIE_MARGIN);
  const proteinOk = protein >= targets.protein * MIN_PROTEIN_RATIO;
  return caloriesOk && proteinOk ? "done" : "pending";
}

/** What's still missing today to hit the target (0 when already there). */
export function remainingToday(totals: DayTotals | undefined, targets: Targets): DayTotals {
  return {
    calories: Math.max(0, Math.ceil(targets.calories * (1 - CALORIE_MARGIN) - (totals?.calories ?? 0))),
    protein: Math.max(0, Math.ceil(targets.protein * MIN_PROTEIN_RATIO - (totals?.protein ?? 0))),
  };
}

export interface Run {
  count: number;
  /** First day (or week start) of the run; null when count is 0. */
  start: string | null;
}

/** One day of the current week, for the Monday–Sunday strip. */
export interface WeekDay {
  date: string;
  state: "done" | "frozen" | "missed" | "today" | "future";
}

export interface NutritionStreak {
  current: Run;
  best: Run;
  today: DayStatus;
  remaining: DayTotals;
  /** Freezes held now. */
  freezes: number;
  /** Past days a freeze covered. */
  frozenDays: Set<string>;
  /** Monday–Sunday of the current week. */
  week: WeekDay[];
}

export function nutritionStreak(
  totalsByDate: ReadonlyMap<string, DayTotals>,
  targets: Targets,
  today: string,
): NutritionStreak {
  const hits = new Set<string>();
  for (const [date, totals] of totalsByDate) {
    if (date < today && dayStatus(totals, targets) === "done") hits.add(date);
  }
  const status = dayStatus(totalsByDate.get(today), targets);

  let count = 0;
  let start: string | null = null;
  let freezes = 0;
  let best: Run = { count: 0, start: null };
  const frozenDays = new Set<string>();

  const hit = (date: string) => {
    if (count === 0) start = date;
    count += 1;
    if (count % FREEZE_EVERY === 0) freezes = Math.min(MAX_FREEZES, freezes + 1);
    if (count > best.count) best = { count, start };
  };

  // Walk every past day from the first logged one: misses spend freezes.
  const firstLogged = [...totalsByDate.keys()].filter((d) => d < today).sort()[0];
  if (firstLogged) {
    for (let date = firstLogged; date < today; date = addDays(date, 1)) {
      if (hits.has(date)) {
        hit(date);
      } else if (count > 0 && freezes > 0) {
        freezes -= 1;
        frozenDays.add(date);
      } else {
        count = 0;
        start = null;
        freezes = 0;
      }
    }
  }
  if (status === "done") hit(today);

  const monday = weekStart(today);
  const week: WeekDay[] = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i);
    const state: WeekDay["state"] =
      date > today
        ? "future"
        : date === today
          ? status === "done"
            ? "done"
            : "today"
          : hits.has(date)
            ? "done"
            : frozenDays.has(date)
              ? "frozen"
              : "missed";
    return { date, state };
  });

  return {
    current: { count, start: count > 0 ? start : null },
    best,
    today: status,
    remaining: remainingToday(totalsByDate.get(today), targets),
    freezes,
    frozenDays,
    week,
  };
}

// ---------------------------------------------------------------------------
// Workouts (weeks)
// ---------------------------------------------------------------------------

export interface WeekProgress {
  /** Workout days this week (several workouts on one day count once). */
  done: number;
  goal: number;
  /** Days left this week, today included. */
  daysLeft: number;
  met: boolean;
}

export interface WeeklyStreak {
  current: Run;
  best: Run;
  thisWeek: WeekProgress;
  /** Kept from previous weeks, but this week's goal is getting tight. */
  atRisk: boolean;
  /** This week can no longer reach the goal: the streak ends on Sunday. */
  lost: boolean;
}

function daysLeftInWeek(today: string): number {
  return 7 - ((new Date(toUtc(today)).getUTCDay() + 6) % 7);
}

/**
 * @param goalFor the goal in force for a week (by its Monday), so past weeks
 *   are judged by the goal they had.
 */
export function workoutStreak(
  workoutDates: Iterable<string>,
  goalFor: (week: string) => number,
  today: string,
): WeeklyStreak {
  const daysByWeek = new Map<string, number>();
  for (const date of new Set(workoutDates)) {
    if (date > today) continue;
    const week = weekStart(date);
    daysByWeek.set(week, (daysByWeek.get(week) ?? 0) + 1);
  }
  const metWeeks = new Set([...daysByWeek].filter(([week, days]) => days >= goalFor(week)).map(([w]) => w));

  const currentWeek = weekStart(today);
  const goal = goalFor(currentWeek);
  const done = daysByWeek.get(currentWeek) ?? 0;
  const thisWeek = { done, goal, daysLeft: daysLeftInWeek(today), met: done >= goal };

  // Current run: back from this week (if met) or last week.
  let count = 0;
  let cursor = thisWeek.met ? currentWeek : addDays(currentWeek, -7);
  while (metWeeks.has(cursor)) {
    count += 1;
    cursor = addDays(cursor, -7);
  }
  const current: Run = { count, start: count > 0 ? addDays(cursor, 7) : null };

  // Best run over all met weeks.
  let best: Run = { count: 0, start: null };
  let run = 0;
  let runStart: string | null = null;
  let prev: string | null = null;
  for (const week of [...metWeeks].sort()) {
    if (prev && addDays(prev, 7) === week) run += 1;
    else {
      run = 1;
      runStart = week;
    }
    if (run > best.count) best = { count: run, start: runStart };
    prev = week;
  }

  const needed = goal - done;
  const kept = current.count > 0 && !thisWeek.met;
  return {
    current,
    best,
    thisWeek,
    atRisk: kept && needed >= thisWeek.daysLeft - 1 && needed <= thisWeek.daysLeft,
    lost: kept && needed > thisWeek.daysLeft,
  };
}

// ---------------------------------------------------------------------------
// Both
// ---------------------------------------------------------------------------

export interface Streaks {
  nutrition: NutritionStreak;
  workout: WeeklyStreak;
}

export function computeStreaks(input: {
  totalsByDate: ReadonlyMap<string, DayTotals>;
  workoutDates: Iterable<string>;
  targets: Targets;
  goalFor: (week: string) => number;
  today: string;
}): Streaks {
  return {
    nutrition: nutritionStreak(input.totalsByDate, input.targets, input.today),
    workout: workoutStreak(input.workoutDates, input.goalFor, input.today),
  };
}

// ---------------------------------------------------------------------------
// Milestones and labels
// ---------------------------------------------------------------------------

/** The milestone reached exactly now (the day or week the count hits it). */
export function milestoneReached(count: number, milestones: readonly number[]): number | null {
  return milestones.includes(count) ? count : null;
}

/** "1 día", "5 días", "1 semana", "3 semanas". */
export function formatCount(count: number, unit: "day" | "week"): string {
  if (unit === "day") return `${count} ${count === 1 ? "día" : "días"}`;
  return `${count} ${count === 1 ? "semana" : "semanas"}`;
}
