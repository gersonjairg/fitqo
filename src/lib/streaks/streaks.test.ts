import { describe, expect, it } from "vitest";
import {
  type DayTotals,
  addDays,
  computeStreaks,
  dayStatus,
  formatCount,
  milestoneReached,
  nutritionStreak,
  remainingToday,
  weekStart,
  workoutStreak,
} from "./streaks";

const targets = { calories: 2000, protein: 150 };
const hit: DayTotals = { calories: 2000, protein: 150 };
const miss: DayTotals = { calories: 1200, protein: 60 };

function days(map: Record<string, DayTotals>) {
  return new Map(Object.entries(map));
}

describe("dates", () => {
  it("adds days across months and years", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
  it("finds the Monday of the week", () => {
    expect(weekStart("2026-12-23")).toBe("2026-12-21"); // Wednesday
    expect(weekStart("2026-12-21")).toBe("2026-12-21"); // Monday
    expect(weekStart("2026-12-27")).toBe("2026-12-21"); // Sunday
  });
});

describe("dayStatus", () => {
  it("needs calories within ±10% and protein at 90%", () => {
    expect(dayStatus({ calories: 1800, protein: 135 }, targets)).toBe("done");
    expect(dayStatus({ calories: 2200, protein: 200 }, targets)).toBe("done");
    expect(dayStatus({ calories: 1799, protein: 150 }, targets)).toBe("pending");
    expect(dayStatus({ calories: 2000, protein: 134 }, targets)).toBe("pending");
    expect(dayStatus({ calories: 2201, protein: 150 }, targets)).toBe("over");
    expect(dayStatus(undefined, targets)).toBe("pending");
  });
  it("never counts without a calorie target", () => {
    expect(dayStatus(hit, { calories: 0, protein: 0 })).toBe("pending");
  });
  it("says what's missing", () => {
    expect(remainingToday({ calories: 1500, protein: 100 }, targets)).toEqual({ calories: 300, protein: 35 });
    expect(remainingToday(hit, targets)).toEqual({ calories: 0, protein: 0 });
  });
});

describe("nutritionStreak", () => {
  const today = "2026-12-23";
  it("counts today when it's done", () => {
    const s = nutritionStreak(days({ "2026-12-21": hit, "2026-12-22": hit, "2026-12-23": hit }), targets, today);
    expect(s.current).toEqual({ count: 3, start: "2026-12-21" });
    expect(s.today).toBe("done");
  });
  it("keeps yesterday's streak while today is pending", () => {
    const s = nutritionStreak(days({ "2026-12-21": hit, "2026-12-22": hit, "2026-12-23": miss }), targets, today);
    expect(s.current.count).toBe(2);
    expect(s.today).toBe("pending");
  });
  it("breaks on a missed day and keeps the best run", () => {
    const s = nutritionStreak(
      days({
        "2026-12-10": hit,
        "2026-12-11": hit,
        "2026-12-12": hit,
        "2026-12-13": hit,
        "2026-12-20": hit,
        "2026-12-21": miss,
        "2026-12-22": hit,
      }),
      targets,
      today,
    );
    expect(s.current).toEqual({ count: 1, start: "2026-12-22" });
    expect(s.best).toEqual({ count: 4, start: "2026-12-10" });
  });
  it("is 0 when yesterday was missed and today isn't done", () => {
    const s = nutritionStreak(days({ "2026-12-21": hit }), targets, today);
    expect(s.current.count).toBe(0);
    expect(s.best.count).toBe(1);
  });
});

describe("workoutStreak", () => {
  // Wednesday: Mon–Wed done, 5 days left including today.
  const today = "2026-12-23";
  const fullWeeks = [
    "2026-12-01", "2026-12-03", "2026-12-05", // week of Nov 30
    "2026-12-08", "2026-12-09", "2026-12-12", // week of Dec 7
    "2026-12-14", "2026-12-16", "2026-12-18", // week of Dec 14
  ];

  it("counts weeks reaching the goal, the current one once met", () => {
    const pending = workoutStreak([...fullWeeks, "2026-12-21"], 3, today);
    expect(pending.current).toEqual({ count: 3, start: "2026-11-30" });
    expect(pending.thisWeek).toEqual({ done: 1, goal: 3, daysLeft: 5, met: false });
    expect(pending.atRisk).toBe(false);

    const met = workoutStreak([...fullWeeks, "2026-12-21", "2026-12-22", "2026-12-23"], 3, today);
    expect(met.current.count).toBe(4);
    expect(met.thisWeek.met).toBe(true);
  });

  it("counts several workouts on one day once", () => {
    const s = workoutStreak(["2026-12-21", "2026-12-21", "2026-12-21"], 3, today);
    expect(s.thisWeek.done).toBe(1);
  });

  it("breaks after a week under the goal", () => {
    const s = workoutStreak(["2026-12-01", "2026-12-03", "2026-12-05", "2026-12-08"], 3, today);
    expect(s.current.count).toBe(0);
    expect(s.best.count).toBe(1);
  });

  it("flags risk late in the week and loss when out of reach", () => {
    // Saturday: 2 days left; 1 of 3 done → needs 2: at risk.
    const sat = workoutStreak([...fullWeeks, "2026-12-21"], 3, "2026-12-26");
    expect(sat.atRisk).toBe(true);
    // Sunday: 1 day left; needs 2: lost.
    const sun = workoutStreak([...fullWeeks, "2026-12-21"], 3, "2026-12-27");
    expect(sun.lost).toBe(true);
    expect(sun.atRisk).toBe(false);
  });
});

describe("computeStreaks", () => {
  it("counts perfect weeks: workout goal plus 5 nutrition days", () => {
    const today = "2026-12-23";
    const totals = new Map<string, DayTotals>();
    // Week of Dec 14: 5 nutrition days. Week of Dec 7: only 4.
    for (const d of ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18"]) totals.set(d, hit);
    for (const d of ["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10"]) totals.set(d, hit);
    const workouts = ["2026-12-07", "2026-12-09", "2026-12-11", "2026-12-14", "2026-12-16", "2026-12-18"];
    const s = computeStreaks({ totalsByDate: totals, workoutDates: workouts, targets, weeklyGoal: 3, today });
    expect(s.workout.current.count).toBe(2);
    expect(s.combined.current).toEqual({ count: 1, start: "2026-12-14" });
    expect(s.combined.best.count).toBe(1);
  });

  it("clamps the weekly goal to 1–7", () => {
    const s = computeStreaks({ totalsByDate: new Map(), workoutDates: [], targets, weeklyGoal: 12, today: "2026-12-23" });
    expect(s.workout.thisWeek.goal).toBe(7);
  });
});

describe("milestones and labels", () => {
  it("matches exact milestones only", () => {
    expect(milestoneReached(7, [7, 14])).toBe(7);
    expect(milestoneReached(8, [7, 14])).toBeNull();
  });
  it("formats counts in Spanish", () => {
    expect(formatCount(1, "day")).toBe("1 día");
    expect(formatCount(3, "day")).toBe("3 días");
    expect(formatCount(1, "week")).toBe("1 semana");
    expect(formatCount(4, "week")).toBe("4 semanas");
  });
});
