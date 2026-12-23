import { describe, expect, it } from "vitest";
import { streakAlert } from "./messages";
import type { Streaks, WeeklyStreak } from "./streaks";

function week(partial: Partial<WeeklyStreak> = {}): WeeklyStreak {
  return {
    current: { count: 0, start: null },
    best: { count: 0, start: null },
    thisWeek: { done: 0, goal: 3, daysLeft: 5, met: false },
    atRisk: false,
    lost: false,
    ...partial,
  };
}

function streaks(partial: Partial<Streaks> = {}): Streaks {
  return {
    nutrition: {
      current: { count: 0, start: null },
      best: { count: 0, start: null },
      today: "pending",
      remaining: { calories: 0, protein: 0 },
      freezes: 0,
      frozenDays: new Set<string>(),
      week: [],
    },
    workout: week(),
    ...partial,
  };
}

const TODAY = "2026-12-23";

describe("streakAlert", () => {
  it("is null when nothing is going on", () => {
    expect(streakAlert(streaks(), 20, TODAY)).toBeNull();
  });

  it("celebrates a nutrition milestone once today is done", () => {
    const s = streaks({
      nutrition: {
        current: { count: 7, start: "2026-12-17" },
        best: { count: 7, start: "2026-12-17" },
        today: "done",
        remaining: { calories: 0, protein: 0 },
        freezes: 0,
        frozenDays: new Set<string>(),
        week: [],
      },
    });
    expect(streakAlert(s, 9, TODAY)).toMatchObject({
      key: "milestone:nutrition:7:2026-12-17",
      tone: "celebrate",
      title: "¡Una semana entera cumpliendo tu nutrición!",
    });
  });

  it("reminds about the nutrition streak in the evening only", () => {
    const s = streaks({
      nutrition: {
        current: { count: 5, start: "2026-12-18" },
        best: { count: 5, start: "2026-12-18" },
        today: "pending",
        remaining: { calories: 1300, protein: 40 },
        freezes: 0,
        frozenDays: new Set<string>(),
        week: [],
      },
    });
    expect(streakAlert(s, 12, TODAY)).toBeNull();
    expect(streakAlert(s, 19, TODAY)).toMatchObject({
      tone: "warning",
      title: "No pierdas tu racha de 5 días",
      body: "Hoy te faltan 1,300 kcal y 40 g de proteína.",
    });
  });

  it("warns about the workout goal late in the week", () => {
    const s = streaks({
      workout: week({
        current: { count: 3, start: "2026-11-30" },
        thisWeek: { done: 1, goal: 3, daysLeft: 2, met: false },
        atRisk: true,
      }),
    });
    expect(streakAlert(s, 10, TODAY)).toMatchObject({
      title: "No pierdas tu racha de 3 semanas",
      body: "Te faltan 2 entrenos esta semana para cumplir tu meta.",
    });
  });

  it("tells when the workout streak can't be kept this week", () => {
    const s = streaks({ workout: week({ current: { count: 2, start: "2026-12-07" }, lost: true }) });
    expect(streakAlert(s, 10, TODAY)).toMatchObject({ tone: "info", title: "Tu racha de 2 semanas termina esta semana" });
  });

  it("says when a freeze saved the streak yesterday", () => {
    const s = streaks({
      nutrition: {
        current: { count: 9, start: "2026-12-14" },
        best: { count: 9, start: "2026-12-14" },
        today: "pending",
        remaining: { calories: 500, protein: 0 },
        freezes: 0,
        frozenDays: new Set(["2026-12-22"]),
        week: [],
      },
    });
    expect(streakAlert(s, 10, TODAY)).toMatchObject({ emoji: "🧊", title: "Un protector salvó tu racha" });
  });
});
