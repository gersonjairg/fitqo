import { describe, it, expect } from "vitest";
import {
  RANGES,
  sanitizeNumberText,
  parseNumberText,
  isInRange,
  stepValue,
} from "./number-input";

describe("sanitizeNumberText", () => {
  it("keeps digits only in integer mode", () => {
    expect(sanitizeNumberText("2a5.-", false)).toBe("25");
    expect(sanitizeNumberText("12,5", false)).toBe("125");
  });
  it("accepts comma and dot as decimal separator", () => {
    expect(sanitizeNumberText("70,5", true)).toBe("70.5");
    expect(sanitizeNumberText("70.5", true)).toBe("70.5");
  });
  it("allows only one separator and one decimal", () => {
    expect(sanitizeNumberText("7.0.5", true)).toBe("7.0");
    expect(sanitizeNumberText("70.55", true)).toBe("70.5");
  });
  it("strips junk", () => {
    expect(sanitizeNumberText("abc", true)).toBe("");
    expect(sanitizeNumberText("-5e3", true)).toBe("53");
  });
});

describe("parseNumberText", () => {
  it("returns empty for blank or lone dot", () => {
    expect(parseNumberText("")).toBe("");
    expect(parseNumberText(".")).toBe("");
  });
  it("parses numbers including trailing dot", () => {
    expect(parseNumberText("70.5")).toBe(70.5);
    expect(parseNumberText("70.")).toBe(70);
  });
});

describe("isInRange", () => {
  it("validates bounds", () => {
    expect(isInRange(14, RANGES.age)).toBe(true);
    expect(isInRange(13, RANGES.age)).toBe(false);
    expect(isInRange(100, RANGES.age)).toBe(true);
    expect(isInRange(101, RANGES.age)).toBe(false);
    expect(isInRange("", RANGES.weight)).toBe(false);
    expect(isInRange(29.5, RANGES.weight)).toBe(false);
  });
});

describe("stepValue", () => {
  it("increments and decrements", () => {
    expect(stepValue(25, 1, RANGES.age)).toBe(26);
    expect(stepValue(70, -0.5, RANGES.weight)).toBe(69.5);
  });
  it("clamps to range", () => {
    expect(stepValue(100, 1, RANGES.age)).toBe(100);
    expect(stepValue(14, -1, RANGES.age)).toBe(14);
  });
  it("avoids float drift", () => {
    expect(stepValue(70.1, 0.5, RANGES.weight)).toBe(70.6);
  });
  it("starts at the minimum from empty", () => {
    expect(stepValue("", 1, RANGES.age)).toBe(14);
    expect(stepValue("", -1, RANGES.age)).toBe(14);
  });
});
