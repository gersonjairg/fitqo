import { describe, expect, it } from "vitest";
import { capitalizeName, normalizeName } from "./names";

describe("capitalizeName", () => {
  it("capitalizes every word", () => {
    expect(capitalizeName("gerson empresa")).toBe("Gerson Empresa");
    expect(capitalizeName("ángela núñez")).toBe("Ángela Núñez");
  });

  it("keeps particles lowercase after the first word", () => {
    expect(capitalizeName("maría de los ángeles")).toBe("María de los Ángeles");
    expect(capitalizeName("De la Cruz")).toBe("De la Cruz");
  });

  it("handles hyphens and apostrophes, and keeps the rest as typed", () => {
    expect(capitalizeName("maría-josé o'neill")).toBe("María-José O'Neill");
    expect(capitalizeName("mcDonald")).toBe("McDonald");
  });

  it("keeps spacing while typing", () => {
    expect(capitalizeName("gerson ")).toBe("Gerson ");
    expect(capitalizeName("")).toBe("");
  });
});

describe("normalizeName", () => {
  it("trims and collapses spaces", () => {
    expect(normalizeName("  gerson   guerrero ")).toBe("Gerson Guerrero");
  });
});
