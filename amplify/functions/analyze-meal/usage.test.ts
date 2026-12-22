import { describe, expect, it } from "vitest";
import { type UsageStore, consumeAiQuota, refundAiQuota, usageDay } from "./usage.js";

function memoryStore(): UsageStore & { data: Map<string, number> } {
  const data = new Map<string, number>();
  return {
    data,
    async get(key) {
      return data.has(key) ? (data.get(key) as number) : null;
    },
    async set(key, count) {
      data.set(key, count);
    },
  };
}

const noon = new Date("2026-12-22T17:00:00Z"); // 12:00 in UTC-5

describe("usageDay", () => {
  it("rolls over at midnight UTC-5", () => {
    expect(usageDay(new Date("2026-12-23T04:59:00Z"))).toBe("2026-12-22");
    expect(usageDay(new Date("2026-12-23T05:00:00Z"))).toBe("2026-12-23");
  });
});

describe("consumeAiQuota", () => {
  it("allows up to the limit per user and day, then refuses", async () => {
    const store = memoryStore();
    const results = [];
    for (let i = 0; i < 4; i++) results.push(await consumeAiQuota(store, "u1", noon, 3));
    expect(results).toEqual([true, true, true, false]);
    expect(store.data.get("u1#2026-12-22")).toBe(3);
  });

  it("counts users and days separately", async () => {
    const store = memoryStore();
    await consumeAiQuota(store, "u1", noon, 1);
    expect(await consumeAiQuota(store, "u2", noon, 1)).toBe(true);
    expect(await consumeAiQuota(store, "u1", new Date("2026-12-23T17:00:00Z"), 1)).toBe(true);
  });

  it("refunds a failed request", async () => {
    const store = memoryStore();
    await consumeAiQuota(store, "u1", noon, 1);
    await refundAiQuota(store, "u1", noon);
    expect(await consumeAiQuota(store, "u1", noon, 1)).toBe(true);
  });
});
