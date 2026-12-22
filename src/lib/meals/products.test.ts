import { describe, expect, it } from "vitest";
import { describeAmount, matchProducts, parseAmount, pluralize, productToFood } from "./products";

const festival = {
  name: "Galletas Festival chocolate",
  servingGrams: 50,
  unitName: "galleta",
  unitsPerServing: 6,
  calories: 235,
  protein: 2.6,
  carbs: 39,
  fat: 8,
};
const yogurt = { name: "Yogur griego natural", servingGrams: 100, calories: 97, protein: 9, carbs: 4, fat: 5 };

describe("productToFood", () => {
  it("scales a serving to the units eaten: 2 of 6 galletas", () => {
    expect(productToFood(festival, 2, "unit")).toEqual({
      name: "Galletas Festival chocolate (2 galletas)",
      grams: 17,
      calories: 78,
      protein: 0.9,
      carbs: 13,
      fat: 2.7,
    });
  });

  it("supports servings and grams", () => {
    expect(productToFood(festival, 1, "serving").calories).toBe(235);
    expect(productToFood(festival, 25, "grams").calories).toBe(118);
  });

  it("treats units as servings when the product has no countable unit", () => {
    expect(productToFood(yogurt, 2, "unit")).toMatchObject({ grams: 200, calories: 194 });
    expect(describeAmount(yogurt, 2, "unit")).toBe("2 porciones");
  });

  it("describes fractional amounts with a decimal comma", () => {
    expect(describeAmount(festival, 1.5, "serving")).toBe("1,5 porciones");
  });
});

describe("pluralize", () => {
  it("handles common Spanish endings", () => {
    expect(pluralize("galleta", 2)).toBe("galletas");
    expect(pluralize("pan", 2)).toBe("panes");
    expect(pluralize("nuez", 3)).toBe("nueces");
    expect(pluralize("galleta", 1)).toBe("galleta");
  });
});

describe("matchProducts", () => {
  it("finds a product from what the user typed, ignoring accents and plurals", () => {
    expect(matchProducts([yogurt, festival], "Me comí 2 galleta festival")).toEqual([festival]);
    expect(matchProducts([yogurt, festival], "yogur")).toEqual([yogurt]);
  });

  it("returns nothing for unrelated or empty text", () => {
    expect(matchProducts([festival], "arroz con pollo")).toEqual([]);
    expect(matchProducts([festival], "2 de")).toEqual([]);
  });
});

describe("parseAmount", () => {
  it("reads numbers, fractions and words", () => {
    expect(parseAmount("2 galletas")).toBe(2);
    expect(parseAmount("1,5 porciones")).toBe(1.5);
    expect(parseAmount("1/2 paquete")).toBe(0.5);
    expect(parseAmount("media taza")).toBe(0.5);
    expect(parseAmount("galletas")).toBeNull();
  });
});
