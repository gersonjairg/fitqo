// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  LAST_EMAIL_KEY,
  PROMPT_DISMISSED_KEY,
  dismissPrompt,
  getLastEmail,
  isPromptDismissed,
  isWebAuthnSupported,
  setLastEmail,
  hasPasskeyHere,
  isPasskeyAlreadyHereError,
  markPasskeyHere,
  shouldShowPasskeyPrompt,
} from "./passkey";

afterEach(() => {
  window.localStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("isWebAuthnSupported", () => {
  it("is false without PublicKeyCredential", () => {
    expect(isWebAuthnSupported()).toBe(false);
  });

  it("is true when PublicKeyCredential exists", () => {
    vi.stubGlobal("PublicKeyCredential", function PublicKeyCredential() {});
    expect(isWebAuthnSupported()).toBe(true);
  });
});

describe("last email", () => {
  it("returns null when nothing is stored", () => {
    expect(getLastEmail()).toBeNull();
  });

  it("stores a trimmed, lowercased email", () => {
    setLastEmail("  Tu@Correo.COM ");
    expect(window.localStorage.getItem(LAST_EMAIL_KEY)).toBe("tu@correo.com");
    expect(getLastEmail()).toBe("tu@correo.com");
  });

  it("ignores blank emails", () => {
    setLastEmail("   ");
    expect(getLastEmail()).toBeNull();
  });

  it("does not throw when storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("denied");
    });
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("denied");
    });
    expect(() => setLastEmail("a@b.com")).not.toThrow();
    expect(getLastEmail()).toBeNull();
  });
});

describe("prompt dismissal", () => {
  it("defaults to not dismissed and persists the dismissal", () => {
    expect(isPromptDismissed()).toBe(false);
    dismissPrompt();
    expect(window.localStorage.getItem(PROMPT_DISMISSED_KEY)).toBe("1");
    expect(isPromptDismissed()).toBe(true);
  });
});

describe("shouldShowPasskeyPrompt", () => {
  const base = { supported: true, dismissed: false, registeredHere: false, hasLoginId: true };

  it("shows when supported, not dismissed and no passkey on this device", () => {
    expect(shouldShowPasskeyPrompt(base)).toBe(true);
  });

  it.each([
    { supported: false },
    { dismissed: true },
    { registeredHere: true },
    { hasLoginId: false },
  ])("hides when %o", (override) => {
    expect(shouldShowPasskeyPrompt({ ...base, ...override })).toBe(false);
  });
});

describe("passkey on this device", () => {
  it("defaults to none and persists the mark", () => {
    expect(hasPasskeyHere()).toBe(false);
    markPasskeyHere();
    expect(hasPasskeyHere()).toBe(true);
  });

  it("recognizes the browser's 'already registered' errors", () => {
    expect(isPasskeyAlreadyHereError({ name: "InvalidStateError" })).toBe(true);
    expect(isPasskeyAlreadyHereError({ name: "PasskeyAlreadyExists" })).toBe(true);
    expect(isPasskeyAlreadyHereError({ name: "NotAllowedError" })).toBe(false);
    expect(isPasskeyAlreadyHereError(null)).toBe(false);
  });
});
