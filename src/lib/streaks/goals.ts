import { addDays, weekStart } from "./streaks";

/**
 * Weekly workout goal history: each entry applies from its `from` week
 * (a Monday) until the next entry. Changes apply from the next week, so the
 * goal can't be lowered mid-week to complete the current one; the first goal
 * (onboarding) applies right away.
 */
export interface GoalChange {
  /** Monday (YYYY-MM-DD) the goal starts applying. */
  from: string;
  goal: number;
}

export const DEFAULT_WEEKLY_WORKOUT_GOAL = 3;
export const MIN_WEEKLY_GOAL = 1;
export const MAX_WEEKLY_GOAL = 7;

export function clampGoal(goal: number): number {
  return Math.min(MAX_WEEKLY_GOAL, Math.max(MIN_WEEKLY_GOAL, Math.round(goal) || DEFAULT_WEEKLY_WORKOUT_GOAL));
}

/** From the stored JSON (string, possibly double-encoded, or array). */
export function parseGoals(value: unknown): GoalChange[] {
  let data = value;
  for (let i = 0; i < 2 && typeof data === "string"; i++) {
    try {
      data = JSON.parse(data);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(data)) return [];
  return data
    .filter(
      (g): g is GoalChange =>
        typeof g === "object" &&
        g !== null &&
        typeof g.from === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(g.from) &&
        Number.isFinite(Number(g.goal)),
    )
    .map((g) => ({ from: weekStart(g.from), goal: clampGoal(Number(g.goal)) }))
    .sort((a, b) => a.from.localeCompare(b.from));
}

/** The goal in force for the week starting on `week` (a Monday). */
export function goalForWeek(goals: readonly GoalChange[], week: string): number {
  let goal = DEFAULT_WEEKLY_WORKOUT_GOAL;
  for (const change of goals) {
    if (change.from <= week) goal = change.goal;
    else break;
  }
  return goal;
}

/** The change waiting for next week, if any. */
export function pendingGoal(goals: readonly GoalChange[], today: string): GoalChange | null {
  const current = weekStart(today);
  return goals.find((g) => g.from > current) ?? null;
}

/**
 * Record a new goal: from this week when `immediate` (first goal), otherwise
 * from next Monday. A later pending change is replaced. Setting next week's
 * goal back to this week's just cancels the pending change.
 */
export function scheduleGoal(
  goals: readonly GoalChange[],
  goal: number,
  today: string,
  immediate = false,
): GoalChange[] {
  const value = clampGoal(goal);
  const thisWeek = weekStart(today);
  const from = immediate ? thisWeek : addDays(thisWeek, 7);
  const kept = goals.filter((g) => g.from < from);
  if (!immediate && goalForWeek(kept, from) === value) return kept;
  return [...kept, { from, goal: value }];
}
