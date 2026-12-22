import { describe, expect, it } from "vitest";
import { generatePassword, maskEmail, parseFederatedUserName, pickNativeUser } from "./helpers.js";

describe("parseFederatedUserName", () => {
  it("parses google and facebook usernames with capitalized provider", () => {
    expect(parseFederatedUserName("google_1032456")).toEqual({
      providerName: "Google",
      providerUserId: "1032456",
    });
    expect(parseFederatedUserName("Facebook_99")).toEqual({
      providerName: "Facebook",
      providerUserId: "99",
    });
  });

  it("keeps underscores inside the provider user id", () => {
    expect(parseFederatedUserName("google_a_b")?.providerUserId).toBe("a_b");
  });

  it("rejects unknown providers and malformed names", () => {
    expect(parseFederatedUserName("apple_1")).toBeNull();
    expect(parseFederatedUserName("google_")).toBeNull();
    expect(parseFederatedUserName("nounderscore")).toBeNull();
    expect(parseFederatedUserName("_1")).toBeNull();
  });
});

describe("pickNativeUser", () => {
  it("ignores federated users", () => {
    expect(
      pickNativeUser([{ Username: "google_1", UserStatus: "EXTERNAL_PROVIDER" }]),
    ).toBeUndefined();
  });

  it("prefers CONFIRMED native users", () => {
    const picked = pickNativeUser([
      { Username: "google_1", UserStatus: "EXTERNAL_PROVIDER" },
      { Username: "a", UserStatus: "UNCONFIRMED" },
      { Username: "b", UserStatus: "CONFIRMED" },
    ]);
    expect(picked?.Username).toBe("b");
  });

  it("falls back to any native user and handles empty input", () => {
    expect(pickNativeUser([{ Username: "a", UserStatus: "UNCONFIRMED" }])?.Username).toBe("a");
    expect(pickNativeUser(undefined)).toBeUndefined();
    expect(pickNativeUser([])).toBeUndefined();
  });
});

describe("generatePassword", () => {
  it("meets the Cognito default policy", () => {
    for (let i = 0; i < 50; i++) {
      const p = generatePassword();
      expect(p.length).toBeGreaterThanOrEqual(8);
      expect(p).toMatch(/[a-z]/);
      expect(p).toMatch(/[A-Z]/);
      expect(p).toMatch(/[0-9]/);
      expect(p).toMatch(/[!@#$%^&*\-_=+]/);
    }
  });

  it("is random", () => {
    expect(generatePassword()).not.toBe(generatePassword());
  });
});

describe("maskEmail", () => {
  it("hides most of the local part", () => {
    expect(maskEmail("john.doe@gmail.com")).toBe("jo***@gmail.com");
  });
});
