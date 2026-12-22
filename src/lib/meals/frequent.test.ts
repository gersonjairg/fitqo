import { describe, expect, it } from "vitest";
import { frequentFoods } from "./frequent";

const food = (name: string, calories = 100) => ({ name, grams: 100, calories, protein: 1, carbs: 1, fat: 1 });
const meal = (date: string, foods: ReturnType<typeof food>[], corrected?: ReturnType<typeof food>[]) => ({
  date,
  time: "12:00:00",
  detectedFoods: JSON.stringify(foods),
  wasCorrected: Boolean(corrected),
  correctedFoods: corrected ? JSON.stringify(corrected) : null,
});

describe("frequentFoods", () => {
  it("ranks by how often a food was logged, then by recency", () => {
    const meals = [
      meal("2026-12-20", [food("Arroz blanco"), food("Pollo")]),
      meal("2026-12-21", [food("Arroz blanco")]),
      meal("2026-12-22", [food("Huevos revueltos (4)")]),
    ];
    expect(frequentFoods(meals).map((f) => f.name)).toEqual([
      "Arroz blanco",
      "Huevos revueltos (4)",
      "Pollo",
    ]);
  });

  it("merges names that differ only in case or accents, keeping the latest values", () => {
    const meals = [
      meal("2026-12-20", [food("Platano maduro", 200)]),
      meal("2026-12-22", [food("Plátano Maduro", 250)]),
    ];
    expect(frequentFoods(meals)).toEqual([food("Plátano Maduro", 250)]);
  });

  it("uses the corrected foods when the user fixed the AI answer", () => {
    const meals = [meal("2026-12-22", [food("Arroz")], [food("Arroz integral")])];
    expect(frequentFoods(meals).map((f) => f.name)).toEqual(["Arroz integral"]);
  });

  it("respects the limit", () => {
    const meals = [meal("2026-12-22", [food("A"), food("B"), food("C")])];
    expect(frequentFoods(meals, 2)).toHaveLength(2);
  });
});
