import { describe, expect, it } from "vitest";
import { codeLength } from "./email-otp";

describe("codeLength", () => {
  it("expects 6 digits to confirm a sign-up and 8 to sign in", () => {
    expect(codeLength("signUp")).toBe(6);
    expect(codeLength("signIn")).toBe(8);
  });
});
