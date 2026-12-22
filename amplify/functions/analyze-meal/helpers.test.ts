import { describe, expect, it } from "vitest";
import { describePrompt, parseAnalysis, sanitizeFood } from "./helpers.js";

describe("sanitizeFood", () => {
  it("normalises a valid food", () => {
    expect(
      sanitizeFood({
        name: "  Arroz blanco ",
        grams: 150.4,
        calories: "195.6",
        protein: 3.54,
        carbs: 42,
        fat: 0.33,
      }),
    ).toEqual({ name: "Arroz blanco", grams: 150, calories: 196, protein: 3.5, carbs: 42, fat: 0.3 });
  });

  it("clamps negative numbers to zero and defaults missing macros", () => {
    expect(sanitizeFood({ name: "Agua", grams: 250, calories: -5 })).toEqual({
      name: "Agua",
      grams: 250,
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
    });
  });

  it("rejects items without name, grams or calories", () => {
    expect(sanitizeFood({ grams: 100, calories: 100 })).toBeNull();
    expect(sanitizeFood({ name: "Pan", calories: 100 })).toBeNull();
    expect(sanitizeFood({ name: "Pan", grams: 60, calories: "mucho" })).toBeNull();
    expect(sanitizeFood(null)).toBeNull();
  });

  it("truncates very long names", () => {
    expect(sanitizeFood({ name: "x".repeat(200), grams: 1, calories: 1 })?.name).toHaveLength(60);
  });
});

describe("parseAnalysis", () => {
  it("parses plain JSON", () => {
    const result = parseAnalysis(
      '{"isFood": true, "foods": [{"name": "Huevo", "grams": 50, "calories": 72, "protein": 6.3, "carbs": 0.4, "fat": 4.8}]}',
    );
    expect(result.isFood).toBe(true);
    expect(result.foods).toHaveLength(1);
  });

  it("accepts a fenced JSON block", () => {
    const result = parseAnalysis('```json\n{"isFood": true, "foods": [{"name": "Pan", "grams": 60, "calories": 150}]}\n```');
    expect(result.foods[0].name).toBe("Pan");
  });

  it("treats a food answer without usable items as no food", () => {
    expect(parseAnalysis('{"isFood": true, "foods": [{"name": ""}]}')).toEqual({ isFood: false, foods: [] });
  });

  it("honours isFood false", () => {
    expect(parseAnalysis('{"isFood": false, "foods": []}')).toEqual({ isFood: false, foods: [] });
  });

  it("caps the number of foods", () => {
    const foods = Array.from({ length: 30 }, (_, i) => ({ name: `F${i}`, grams: 1, calories: 1 }));
    expect(parseAnalysis(JSON.stringify({ isFood: true, foods })).foods).toHaveLength(15);
  });

  it("throws on non-JSON text", () => {
    expect(() => parseAnalysis("Lo siento, no puedo ayudar")).toThrow();
  });
});

describe("describePrompt", () => {
  it("fences the user's text and asks for the shared JSON shape", () => {
    const prompt = describePrompt("2 tazas de arroz");
    expect(prompt).toContain("<description>\n2 tazas de arroz\n</description>");
    expect(prompt).toContain('{"isFood": boolean, "foods": [');
  });
});
