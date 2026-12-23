import { describe, expect, it } from "vitest";
import { shortTime } from "./meal-types";

describe("shortTime", () => {
  it("formats 12-hour times with am/pm", () => {
    expect(shortTime("00:05:00")).toBe("12:05 am");
    expect(shortTime("08:20:00")).toBe("8:20 am");
    expect(shortTime("12:00:00")).toBe("12:00 pm");
    expect(shortTime("23:51:10")).toBe("11:51 pm");
    expect(shortTime(null)).toBe("");
  });
});
