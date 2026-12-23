/**
 * Streaks, computed from the user's history (no stored counters, so editing,
 * deleting or back-dating a meal or workout can never leave them out of sync).
 *
 * - Nutrition: consecutive days "on target" (calories within ±10% of the goal
 *   and protein at least 90% of it).
 * - Workout: consecutive weeks (Monday–Sunday) reaching the weekly workout
 *   goal, so rest days don't break it.
 * - Combined ("semanas perfectas"): consecutive weeks reaching the workout goal
 *   and at least PERFECT_WEEK_NUTRITION_DAYS nutrition days.
 *
 * Today and the current week are still in progress: they extend a streak once
 * done, but not being done yet never breaks it.
 */

export const CALORIE_MARGIN = 0.1;
export const MIN_PROTEIN_RATIO = 0.9;
export const PERFECT_WEEK_NUTRITION_DAYS = 5;
export const DEFAULT_WEEKLY_WORKOUT_GOAL = 3;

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
  /** Already over the calorie range: today can't count anymore. */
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

/** Longest run of consecutive keys, `step` days apart. */
function longestRun(keys: Iterable<string>, step: number): Run {
  const sorted = [...new Set(keys)].sort();
  let best: Run = { count: 0, start: null };
  let count = 0;
  let start: string | null = null;
  let prev: string | null = null;
  for (const key of sorted) {
    if (prev && addDays(prev, step) === key) {
      count += 1;
    } else {
      count = 1;
      start = key;
    }
    if (count > best.count) best = { count, start };
    prev = key;
  }
  return best;
}

/** Run of consecutive keys ending at `end` (going back `step` days at a time). */
function runEndingAt(keys: Set<string>, end: string, step: number): Run {
  let count = 0;
  let cursor = end;
  while (keys.has(cursor)) {
    count += 1;
    cursor = addDays(cursor, -step);
  }
  return { count, start: count > 0 ? addDays(end, -step * (count - 1)) : null };
}

export interface NutritionStreak {
  current: Run;
  best: Run;
  today: DayStatus;
  remaining: DayTotals;
}

export function nutritionStreak(
  totalsByDate: ReadonlyMap<string, DayTotals>,
  targets: Targets,
  today: string,
): NutritionStreak {
  const hits = new Set<string>();
  for (const [date, totals] of totalsByDate) {
    // Future dates can't exist, but a wrong device clock shouldn't count them.
    if (date <= today && dayStatus(totals, targets) === "done") hits.add(date);
  }
  const status = dayStatus(totalsByDate.get(today), targets);
  const current = runEndingAt(hits, status === "done" ? today : addDays(today, -1), 1);
  return {
    current,
    best: longestRun(hits, 1),
    today: status,
    remaining: remainingToday(totalsByDate.get(today), targets),
  };
}

// ---------------------------------------------------------------------------
// Workouts and perfect weeks (weeks)
// ---------------------------------------------------------------------------

export interface WeekProgress {
  /** Workouts this week, counting one per day. */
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
  /** Kept from previous weeks but this week can no longer (or barely) reach the goal. */
  atRisk: boolean;
  /** Not reachable anymore this week: the streak will end on Sunday. */
  lost: boolean;
}

function weeklyStreak(metWeeks: Set<string>, thisWeek: WeekProgress, today: string): WeeklyStreak {
  const currentWeek = weekStart(today);
  const current = runEndingAt(metWeeks, thisWeek.met ? currentWeek : addDays(currentWeek, -7), 7);
  const needed = thisWeek.goal - thisWeek.done;
  const kept = current.count > 0 && !thisWeek.met;
  return {
    current,
    best: longestRun(metWeeks, 7),
    thisWeek,
    atRisk: kept && needed >= thisWeek.daysLeft - 1 && needed <= thisWeek.daysLeft,
    lost: kept && needed > thisWeek.daysLeft,
  };
}

function daysLeftInWeek(today: string): number {
  return 7 - ((new Date(toUtc(today)).getUTCDay() + 6) % 7);
}

/** Workout days per week start (several workouts on one day count once). */
function workoutDaysByWeek(workoutDates: Iterable<string>, today: string): Map<string, number> {
  const byWeek = new Map<string, number>();
  for (const date of new Set(workoutDates)) {
    if (date > today) continue;
    const week = weekStart(date);
    byWeek.set(week, (byWeek.get(week) ?? 0) + 1);
  }
  return byWeek;
}

export function workoutStreak(workoutDates: Iterable<string>, goal: number, today: string): WeeklyStreak {
  const byWeek = workoutDaysByWeek(workoutDates, today);
  const metWeeks = new Set([...byWeek].filter(([, days]) => days >= goal).map(([week]) => week));
  const done = byWeek.get(weekStart(today)) ?? 0;
  return weeklyStreak(metWeeks, { done, goal, daysLeft: daysLeftInWeek(today), met: done >= goal }, today);
}

export interface Streaks {
  nutrition: NutritionStreak;
  workout: WeeklyStreak;
  /** Perfect weeks: workout goal + PERFECT_WEEK_NUTRITION_DAYS nutrition days. */
  combined: WeeklyStreak;
}

export function computeStreaks(input: {
  totalsByDate: ReadonlyMap<string, DayTotals>;
  workoutDates: Iterable<string>;
  targets: Targets;
  weeklyGoal: number;
  today: string;
}): Streaks {
  const { totalsByDate, targets, today } = input;
  const goal = Math.min(7, Math.max(1, Math.round(input.weeklyGoal || DEFAULT_WEEKLY_WORKOUT_GOAL)));
  const workoutDates = [...input.workoutDates];
  const workout = workoutStreak(workoutDates, goal, today);

  const nutritionDaysByWeek = new Map<string, number>();
  for (const [date, totals] of totalsByDate) {
    if (date > today || dayStatus(totals, targets) !== "done") continue;
    const week = weekStart(date);
    nutritionDaysByWeek.set(week, (nutritionDaysByWeek.get(week) ?? 0) + 1);
  }
  const workoutByWeek = workoutDaysByWeek(workoutDates, today);
  const perfectWeeks = new Set(
    [...workoutByWeek]
      .filter(([week, days]) => days >= goal && (nutritionDaysByWeek.get(week) ?? 0) >= PERFECT_WEEK_NUTRITION_DAYS)
      .map(([week]) => week),
  );
  const currentWeek = weekStart(today);
  const nutritionDone = nutritionDaysByWeek.get(currentWeek) ?? 0;
  const combined = weeklyStreak(
    perfectWeeks,
    {
      // Progress toward a perfect week: the nutrition days, the scarcer part.
      done: nutritionDone,
      goal: PERFECT_WEEK_NUTRITION_DAYS,
      daysLeft: daysLeftInWeek(today),
      met: perfectWeeks.has(currentWeek),
    },
    today,
  );
  // A perfect week also needs the workouts: only flag risk on the combined
  // streak when the workout goal is still reachable too.
  if (combined.current.count > 0 && !combined.thisWeek.met && workout.lost) {
    combined.lost = true;
    combined.atRisk = false;
  }

  return { nutrition: nutritionStreak(totalsByDate, targets, today), workout, combined };
}

// ---------------------------------------------------------------------------
// Milestones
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
