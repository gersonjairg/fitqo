import { describe, expect, it } from "vitest";
import {
  EMAIL_NOT_VERIFIED_MARKER,
  FACEBOOK_NOT_LINKED_MARKER,
  PENDING_FACEBOOK_LINK_ATTRIBUTE,
  decideLink,
  generatePassword,
  maskEmail,
  parseFederatedUserName,
} from "./helpers.js";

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

describe("decideLink", () => {
  const now = 1_000_000;
  const confirmed = { Username: "native-1", UserStatus: "CONFIRMED" };
  const unconfirmed = { Username: "native-2", UserStatus: "UNCONFIRMED" };
  const federated = { Username: "google_1", UserStatus: "EXTERNAL_PROVIDER" };
  const pending = (until: number) => ({
    ...confirmed,
    Attributes: [{ Name: PENDING_FACEBOOK_LINK_ATTRIBUTE, Value: String(until) }],
  });

  describe("Google", () => {
    const google = (users: object[], emailVerified = "true") =>
      decideLink({ providerName: "Google", emailVerified, users, now });

    it("rejects an email Google hasn't verified", () => {
      expect(google([confirmed], "false")).toEqual({ action: "reject", marker: EMAIL_NOT_VERIFIED_MARKER });
      expect(decideLink({ providerName: "Google", emailVerified: undefined, users: [], now }).action).toBe("reject");
    });

    it("links to the CONFIRMED native user, ignoring federated ones", () => {
      expect(google([federated, unconfirmed, confirmed])).toEqual({
        action: "link",
        nativeUsername: "native-1",
        clearPendingLink: false,
      });
    });

    it("never links to an UNCONFIRMED user: deletes it and creates a fresh one", () => {
      expect(google([unconfirmed, federated])).toEqual({ action: "create-and-link", deleteUsernames: ["native-2"] });
      expect(google([])).toEqual({ action: "create-and-link", deleteUsernames: [] });
    });
  });

  describe("Facebook", () => {
    const facebook = (users: object[] | undefined) =>
      decideLink({ providerName: "Facebook", emailVerified: undefined, users: users as never, now });

    it("links only when the confirmed user asked for it and the request hasn't expired", () => {
      expect(facebook([pending(now + 60_000)])).toEqual({
        action: "link",
        nativeUsername: "native-1",
        clearPendingLink: true,
      });
      expect(facebook([pending(now - 1)])).toEqual({ action: "reject", marker: FACEBOOK_NOT_LINKED_MARKER });
    });

    it("never creates accounts or links without a request", () => {
      expect(facebook([confirmed]).action).toBe("reject");
      expect(facebook([]).action).toBe("reject");
      expect(facebook(undefined).action).toBe("reject");
      expect(facebook([{ ...unconfirmed, Attributes: pending(now + 60_000).Attributes }]).action).toBe("reject");
    });
  });

  it("rejects unknown providers", () => {
    expect(decideLink({ providerName: "Apple", emailVerified: "true", users: [confirmed], now }).action).toBe("reject");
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
