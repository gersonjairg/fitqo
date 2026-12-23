import { beforeEach, describe, expect, it } from "vitest";
import {
  clearSocialRetryState,
  consumeSocialRetry,
  isLinkedRetryMessage,
  rememberSocialProvider,
  socialRejectionOf,
} from "./social-retry";

describe("isLinkedRetryMessage", () => {
  it("detects the plain and URL-encoded marker", () => {
    expect(isLinkedRetryMessage("PreSignUp failed with error FITQO_LINKED_RETRY.")).toBe(true);
    expect(
      isLinkedRetryMessage("PreSignUp+failed+with+error+FITQO_LINKED_RETRY.%0A"),
    ).toBe(true);
    expect(isLinkedRetryMessage("PreSignUp%20failed%20with%20error%20FITQO_LINKED_RETRY.")).toBe(true);
  });

  it("ignores other messages and malformed input", () => {
    expect(isLinkedRetryMessage("access_denied")).toBe(false);
    expect(isLinkedRetryMessage("%E0%A4%A")).toBe(false);
    expect(isLinkedRetryMessage(undefined)).toBe(false);
  });
});

describe("consumeSocialRetry", () => {
  beforeEach(() => sessionStorage.clear());

  it("retries once per user-initiated sign-in", () => {
    rememberSocialProvider("Google", true);
    expect(consumeSocialRetry()).toBe("Google");
    expect(consumeSocialRetry()).toBeNull();
    rememberSocialProvider("Google", false); // the automatic retry keeps the flag
    expect(consumeSocialRetry()).toBeNull();
    rememberSocialProvider("Facebook", true); // a new click re-arms it
    expect(consumeSocialRetry()).toBe("Facebook");
  });

  it("returns null with no stored provider and after clearing", () => {
    expect(consumeSocialRetry()).toBeNull();
    rememberSocialProvider("Google", true);
    clearSocialRetryState();
    expect(consumeSocialRetry()).toBeNull();
  });
});

describe("socialRejectionOf", () => {
  it("maps the pre sign-up rejections, plain or URL-encoded", () => {
    expect(socialRejectionOf("PreSignUp failed with error FITQO_FACEBOOK_NOT_LINKED.")).toBe("facebook-not-linked");
    expect(socialRejectionOf("PreSignUp+failed+with+error+FITQO_EMAIL_NOT_VERIFIED.")).toBe("email-not-verified");
  });

  it("ignores the retry marker and anything else", () => {
    expect(socialRejectionOf("PreSignUp failed with error FITQO_LINKED_RETRY.")).toBeNull();
    expect(socialRejectionOf("access_denied")).toBeNull();
    expect(socialRejectionOf(undefined)).toBeNull();
  });
});
