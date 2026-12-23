import { describe, expect, it, vi } from "vitest";

vi.mock("../../../amplify_outputs.json", () => ({ default: {} }));
vi.mock("@/lib/amplify-config", () => ({}));

const { linkedProvidersOf } = await import("./LinkedAccountsCard");

describe("linkedProvidersOf", () => {
  it("reads provider names from Cognito's identities attribute", () => {
    expect(linkedProvidersOf('[{"providerName":"Facebook","userId":"1"},{"providerName":"Google"}]')).toEqual([
      "Facebook",
      "Google",
    ]);
  });

  it("is empty for missing or malformed values", () => {
    expect(linkedProvidersOf(undefined)).toEqual([]);
    expect(linkedProvidersOf("not json")).toEqual([]);
    expect(linkedProvidersOf("{}")).toEqual([]);
  });
});
