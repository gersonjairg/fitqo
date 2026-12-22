import { describe, expect, it } from "vitest";
import { describePrompt, parseAnalysis, parseLabel, sanitizeFood } from "./helpers.js";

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

describe("parseLabel", () => {
  const festival = {
    isLabel: true,
    name: "Galletas Festival chocolate",
    servingGrams: 50,
    unitName: "Galletas ",
    unitsPerServing: 6,
    calories: 235,
    protein: 2.6,
    carbs: 39,
    fat: 8,
  };

  it("reads a per-serving label with countable units", () => {
    expect(parseLabel(JSON.stringify(festival))).toEqual({ ...festival, unitName: "galletas" });
  });

  it("drops units when the count is missing", () => {
    const label = parseLabel(JSON.stringify({ ...festival, unitsPerServing: null }));
    expect(label.unitName).toBeNull();
    expect(label.unitsPerServing).toBeNull();
  });

  it("treats a missing serving size or calories as not a label", () => {
    expect(parseLabel(JSON.stringify({ ...festival, servingGrams: 0 })).isLabel).toBe(false);
    expect(parseLabel(JSON.stringify({ ...festival, calories: "x" })).isLabel).toBe(false);
    expect(parseLabel('{"isLabel": false}').isLabel).toBe(false);
  });

  it("fixes a value copied from the per-100 g column", () => {
    const per100g = { calories: 470, protein: 5.1, carbs: 79, fat: 16 };
    const label = parseLabel(JSON.stringify({ ...festival, fat: 16, per100g }));
    expect(label.fat).toBe(8);
    expect(label.calories).toBe(235); // consistent values are kept as read
    expect(label.carbs).toBe(39);
  });

  it("also fixes a nearby value from another row (saturated fat 7.2 vs total fat 8)", () => {
    const per100g = { calories: 470, protein: 5.1, carbs: 79, fat: 16 };
    expect(parseLabel(JSON.stringify({ ...festival, fat: 7.2, per100g })).fat).toBe(8);
  });

  it("keeps values that differ only by the label's rounding", () => {
    const per100g = { calories: 226, protein: 5.1, carbs: 79, fat: 16 };
    const label = parseLabel(JSON.stringify({ ...festival, calories: 115, protein: 2.6, carbs: 39.5, fat: 8, per100g }));
    expect(label).toMatchObject({ calories: 115, protein: 2.6, carbs: 39.5, fat: 8 });
  });

  it("throws on non-JSON", () => {
    expect(() => parseLabel("sorry")).toThrow("invalid JSON");
  });
});
