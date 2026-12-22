import { describe, expect, it } from "vitest";
import { getEnabledSocialProviders } from "./providers";

describe("getEnabledSocialProviders", () => {
  it("returns nothing when oauth is not configured", () => {
    expect(getEnabledSocialProviders({})).toEqual([]);
    expect(getEnabledSocialProviders({ auth: {} })).toEqual([]);
  });

  it("maps configured providers and ignores unsupported ones", () => {
    expect(
      getEnabledSocialProviders({
        auth: { oauth: { identity_providers: ["FACEBOOK", "GOOGLE", "LOGIN_WITH_AMAZON"] } },
      }),
    ).toEqual(["Google", "Facebook"]);
  });
});
