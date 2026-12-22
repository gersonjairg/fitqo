import { describe, expect, it } from "vitest";
import { foodsChanged, scaleFood, sumFoods } from "./foods";

const rice = { name: "Arroz blanco", grams: 150, calories: 195, protein: 3.5, carbs: 42, fat: 0.3 };
const chicken = { name: "Pechuga de pollo", grams: 120, calories: 198, protein: 37, carbs: 0, fat: 4.3 };

describe("scaleFood", () => {
  it("scales calories and macros with the portion", () => {
    expect(scaleFood(rice, 300)).toEqual({ ...rice, grams: 300, calories: 390, protein: 7, carbs: 84, fat: 0.6 });
  });

  it("rounds grams and never goes negative", () => {
    expect(scaleFood(rice, 75.6).grams).toBe(76);
    expect(scaleFood(rice, -10)).toMatchObject({ grams: 0, calories: 0 });
  });

  it("only changes grams when the food has no reference portion", () => {
    const zero = { ...rice, grams: 0, calories: 100 };
    expect(scaleFood(zero, 50)).toEqual({ ...zero, grams: 50 });
  });
});

describe("sumFoods", () => {
  it("adds up calories and macros", () => {
    expect(sumFoods([rice, chicken])).toEqual({ calories: 393, protein: 40.5, carbs: 42, fat: 4.6 });
  });

  it("returns zeros for an empty list", () => {
    expect(sumFoods([])).toEqual({ calories: 0, protein: 0, carbs: 0, fat: 0 });
  });
});

describe("foodsChanged", () => {
  it("is false for an identical list", () => {
    expect(foodsChanged([rice, chicken], [{ ...rice }, { ...chicken }])).toBe(false);
  });

  it("detects edits, additions and removals", () => {
    expect(foodsChanged([rice], [{ ...rice, grams: 200 }])).toBe(true);
    expect(foodsChanged([rice], [rice, chicken])).toBe(true);
    expect(foodsChanged([rice, chicken], [rice])).toBe(true);
  });
});
