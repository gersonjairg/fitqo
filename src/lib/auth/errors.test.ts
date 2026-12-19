import { describe, expect, it } from "vitest";
import { getAuthErrorMessage } from "./errors";

describe("getAuthErrorMessage", () => {
  it("maps known Cognito errors to Spanish messages", () => {
    expect(getAuthErrorMessage({ name: "UsernameExistsException" })).toBe(
      "Ya existe una cuenta con este correo."
    );
    expect(getAuthErrorMessage({ name: "CodeMismatchException" })).toBe(
      "El código no es válido."
    );
  });

  it("does not reveal whether a user exists on login", () => {
    expect(getAuthErrorMessage({ name: "UserNotFoundException" })).toBe(
      getAuthErrorMessage({ name: "NotAuthorizedException" })
    );
  });

  it("falls back to a generic message for unknown errors", () => {
    const fallback = "Ocurrió un error. Intenta de nuevo.";
    expect(getAuthErrorMessage({ name: "SomethingWeird" })).toBe(fallback);
    expect(getAuthErrorMessage("boom")).toBe(fallback);
    expect(getAuthErrorMessage(null)).toBe(fallback);
  });
});
