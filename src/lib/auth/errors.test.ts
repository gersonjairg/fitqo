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

  it("uses code wording (no passwords) for a failed code confirmation", () => {
    expect(getAuthErrorMessage({ name: "NotAuthorizedException" })).toBe(
      "El código no es válido o expiró."
    );
    expect(getAuthErrorMessage({ name: "ExpiredCodeException" })).toMatch(/código/);
  });

  it("never mentions passwords", () => {
    for (const name of [
      "UserNotFoundException",
      "NotAuthorizedException",
      "InvalidParameterException",
      "InvalidPasswordException",
      "UserNotConfirmedException",
    ]) {
      expect(getAuthErrorMessage({ name }).toLowerCase()).not.toContain("contraseña");
    }
  });

  it("falls back to a generic message for unknown errors", () => {
    const fallback = "Ocurrió un error. Intenta de nuevo.";
    expect(getAuthErrorMessage({ name: "SomethingWeird" })).toBe(fallback);
    expect(getAuthErrorMessage("boom")).toBe(fallback);
    expect(getAuthErrorMessage(null)).toBe(fallback);
  });

  it("maps passkey cancellation and support errors", () => {
    for (const name of ["PasskeyAuthenticationCanceled", "PasskeyRegistrationCanceled", "NotAllowedError"]) {
      expect(getAuthErrorMessage({ name })).toBe("Se canceló Face ID.");
    }
    expect(getAuthErrorMessage({ name: "PasskeyNotSupported" })).toMatch(/Face ID/);
    expect(getAuthErrorMessage({ name: "PasskeyAlreadyExists" })).toMatch(/Ya activaste/);
    expect(getAuthErrorMessage({ name: "WebAuthnNotEnabledException" })).toMatch(/código/);
  });
});
