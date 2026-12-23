import { describe, expect, it } from "vitest";
import {
  formatDuration,
  primaryType,
  workoutGroups,
  workoutTitle,
} from "./workout-types";
import { addMonths, groupByDate, monthGrid, monthRange } from "./calendar";

describe("primaryType", () => {
  it("uses the only group picked", () => {
    expect(primaryType(["legs"])).toBe("legs");
  });
  it("prefers full_body when picked", () => {
    expect(primaryType(["arms", "full_body"])).toBe("full_body");
  });
  it("uses the first group in display order", () => {
    expect(primaryType(["arms", "chest"])).toBe("chest");
  });
  it("maps core (not a Workout.type) to other", () => {
    expect(primaryType(["core"])).toBe("other");
    expect(primaryType(["core", "arms"])).toBe("arms");
  });
  it("falls back to other with nothing picked", () => {
    expect(primaryType([])).toBe("other");
  });
});

describe("workoutGroups", () => {
  it("reads muscleGroups in display order, dropping unknown values", () => {
    expect(workoutGroups({ type: "arms", muscleGroups: ["arms", "x", null, "chest"] })).toEqual([
      "chest",
      "arms",
    ]);
  });
  it("falls back to type, then other", () => {
    expect(workoutGroups({ type: "cardio", muscleGroups: null })).toEqual(["cardio"]);
    expect(workoutGroups({ type: null, muscleGroups: [] })).toEqual(["other"]);
  });
});

describe("workoutTitle", () => {
  it("joins labels in Spanish", () => {
    expect(workoutTitle(["chest"])).toBe("Pecho");
    expect(workoutTitle(["chest", "arms"])).toBe("Pecho y Brazos");
    expect(workoutTitle(["chest", "back", "arms"])).toBe("Pecho, Espalda y Brazos");
  });
});

describe("formatDuration", () => {
  it("formats minutes and hours", () => {
    expect(formatDuration(45)).toBe("45 min");
    expect(formatDuration(60)).toBe("1 h");
    expect(formatDuration(90)).toBe("1 h 30 min");
    expect(formatDuration(0)).toBe("");
    expect(formatDuration(null)).toBe("");
  });
});

describe("calendar", () => {
  it("builds a Monday-first grid with padding", () => {
    // December 2026 starts on a Tuesday and has 31 days.
    const weeks = monthGrid({ year: 2026, month: 11 });
    expect(weeks[0]).toEqual([null, "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"]);
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(weeks.flat().filter(Boolean)).toHaveLength(31);
    expect(weeks[weeks.length - 1]).toEqual(["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", null, null, null]);
  });

  it("gives the month's first and last dates", () => {
    expect(monthRange({ year: 2028, month: 1 })).toEqual({ start: "2028-02-01", end: "2028-02-29" });
  });

  it("moves across years", () => {
    expect(addMonths({ year: 2026, month: 11 }, 1)).toEqual({ year: 2027, month: 0 });
    expect(addMonths({ year: 2026, month: 0 }, -1)).toEqual({ year: 2025, month: 11 });
  });

  it("groups by date, latest time first", () => {
    const grouped = groupByDate([
      { id: "a", date: "2026-12-01", time: "08:00:00" },
      { id: "b", date: "2026-12-02", time: null },
      { id: "c", date: "2026-12-01", time: "19:00:00" },
    ]);
    expect(grouped.get("2026-12-01")?.map((w) => w.id)).toEqual(["c", "a"]);
    expect(grouped.get("2026-12-02")?.map((w) => w.id)).toEqual(["b"]);
  });
});
