import { describe, expect, it } from "vitest";
import { type BodyEntry, change, inRange, measurementsFor, niceDomain, signed, weightTrend, withPhotos } from "./stats";

const e = (date: string, weight: number, extra: Partial<BodyEntry> = {}): BodyEntry => ({ id: date, date, weight, ...extra });

describe("weightTrend", () => {
  it("is null with too little data", () => {
    expect(weightTrend([], "2026-12-26")).toBeNull();
    expect(weightTrend([e("2026-12-25", 80)], "2026-12-26")).toBeNull();
    // two weigh-ins only 3 days apart
    expect(weightTrend([e("2026-12-22", 80), e("2026-12-25", 79)], "2026-12-26")).toBeNull();
  });

  it("finds a loss in kg per week", () => {
    const t = weightTrend([e("2026-12-05", 82), e("2026-12-12", 81.5), e("2026-12-19", 81), e("2026-12-26", 80.5)], "2026-12-26");
    expect(t).toEqual({ direction: "down", kgPerWeek: -0.5 });
  });

  it("calls small changes stable and ignores weigh-ins older than 4 weeks", () => {
    const t = weightTrend([e("2026-10-01", 90), e("2026-12-12", 80), e("2026-12-26", 80.1)], "2026-12-26");
    expect(t?.direction).toBe("stable");
  });

  it("finds a gain", () => {
    expect(weightTrend([e("2026-12-12", 70), e("2026-12-26", 71)], "2026-12-26")?.direction).toBe("up");
  });
});

describe("change", () => {
  it("compares the first and last recorded values, skipping blanks", () => {
    const entries = [e("2026-12-20", 80, { waist: 90 }), e("2026-12-01", 82, { waist: null }), e("2026-12-26", 79, { waist: 88.5 })];
    expect(change(entries, (x) => x.weight)).toEqual({ first: 82, last: 79, delta: -3, count: 3 });
    expect(change(entries, (x) => x.waist)).toEqual({ first: 90, last: 88.5, delta: -1.5, count: 2 });
    expect(change(entries, (x) => x.neck)).toBeNull();
  });
});

describe("inRange", () => {
  it("keeps the last 30/90 days, sorted", () => {
    const entries = [e("2026-12-20", 1), e("2026-08-01", 2), e("2026-11-01", 3)];
    expect(inRange(entries, "1m", "2026-12-26").map((x) => x.date)).toEqual(["2026-12-20"]);
    expect(inRange(entries, "3m", "2026-12-26").map((x) => x.date)).toEqual(["2026-11-01", "2026-12-20"]);
    expect(inRange(entries, "all", "2026-12-26")).toHaveLength(3);
  });
});

describe("signed", () => {
  it("uses a real minus sign and one decimal", () => {
    expect(signed(1.54)).toBe("+1.5");
    expect(signed(-0.26)).toBe("−0.3");
    expect(signed(0.01)).toBe("0");
  });
});

describe("niceDomain", () => {
  it("pads and rounds, with a minimum span", () => {
    expect(niceDomain([80, 80])).toEqual([78, 82]);
    expect(niceDomain([70, 90])).toEqual([68, 92]);
  });
});

describe("withPhotos", () => {
  it("keeps only entries with a photo", () => {
    expect(withPhotos([e("2026-12-01", 80), e("2026-12-08", 80, { photoBack: "k" })]).map((x) => x.date)).toEqual(["2026-12-08"]);
  });
});

describe("measurementsFor", () => {
  it("asks men for waist, neck and glutes, women for waist, hips and neck", () => {
    expect(measurementsFor("male").map((m) => m.label)).toEqual(["Cintura", "Cuello", "Glúteo"]);
    expect(measurementsFor("female").map((m) => m.label)).toEqual(["Cintura", "Cadera", "Cuello"]);
    expect(measurementsFor("female").map((m) => m.key)).toEqual(["waist", "hips", "neck"]);
  });
});
