import { describe, expect, it } from "vitest";
import { goalForWeek, parseGoals, pendingGoal, scheduleGoal } from "./goals";

const today = "2026-12-23"; // Wednesday; week of Dec 21

describe("workout goal history", () => {
  it("defaults to 3 without history", () => {
    expect(goalForWeek([], "2026-12-21")).toBe(3);
  });

  it("applies the first goal right away", () => {
    const goals = scheduleGoal([], 4, today, true);
    expect(goals).toEqual([{ from: "2026-12-21", goal: 4 }]);
    expect(goalForWeek(goals, "2026-12-21")).toBe(4);
  });

  it("applies later changes from next Monday only", () => {
    const start = scheduleGoal([], 4, "2026-12-01", true);
    const goals = scheduleGoal(start, 2, today);
    expect(goalForWeek(goals, "2026-12-21")).toBe(4); // this week keeps its goal
    expect(goalForWeek(goals, "2026-12-28")).toBe(2);
    expect(pendingGoal(goals, today)).toEqual({ from: "2026-12-28", goal: 2 });
  });

  it("replaces a pending change and cancels it when set back", () => {
    const start = scheduleGoal([], 4, "2026-12-01", true);
    const changed = scheduleGoal(scheduleGoal(start, 2, today), 5, today);
    expect(changed.filter((g) => g.from === "2026-12-28")).toEqual([{ from: "2026-12-28", goal: 5 }]);
    expect(scheduleGoal(changed, 4, today)).toEqual(start);
    expect(pendingGoal(scheduleGoal(changed, 4, today), today)).toBeNull();
  });

  it("keeps past weeks on the goal they had", () => {
    const goals = [
      { from: "2026-11-30", goal: 3 },
      { from: "2026-12-14", goal: 5 },
    ];
    expect(goalForWeek(goals, "2026-12-07")).toBe(3);
    expect(goalForWeek(goals, "2026-12-14")).toBe(5);
    expect(goalForWeek(goals, "2026-11-23")).toBe(3); // before any change: default
  });

  it("parses stored JSON, clamping and normalising to Mondays", () => {
    expect(parseGoals(JSON.stringify([{ from: "2026-12-23", goal: 12 }, { from: "x", goal: "a" }]))).toEqual([
      { from: "2026-12-21", goal: 7 },
    ]);
    expect(parseGoals(null)).toEqual([]);
  });
});
