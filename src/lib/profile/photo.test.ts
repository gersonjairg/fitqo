import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/amplify-config", () => ({}));
vi.mock("aws-amplify/auth", () => ({ fetchUserAttributes: vi.fn() }));
vi.mock("aws-amplify/storage", () => ({ getUrl: vi.fn(), remove: vi.fn(), uploadData: vi.fn() }));
vi.mock("@/lib/data/storage-url", () => ({ signedUrl: vi.fn(), forgetSignedUrl: vi.fn() }));
vi.mock("@/lib/data/profile", () => ({ getDataClient: vi.fn(), setCachedProfile: vi.fn() }));

import { pictureUrlFrom, providerFrom } from "./photo";
import { fitWithin, squareCrop } from "@/lib/utils/resize-image";

describe("pictureUrlFrom", () => {
  it("accepts Google's plain https URL", () => {
    expect(pictureUrlFrom("https://lh3.googleusercontent.com/a/abc=s96-c")).toBe(
      "https://lh3.googleusercontent.com/a/abc=s96-c",
    );
  });

  it("reads Facebook's Graph JSON", () => {
    const raw = JSON.stringify({ data: { height: 50, is_silhouette: false, url: "https://platform-lookaside.fbsbx.com/p.jpg", width: 50 } });
    expect(pictureUrlFrom(raw)).toBe("https://platform-lookaside.fbsbx.com/p.jpg");
  });

  it("rejects missing, malformed or non-https values", () => {
    expect(pictureUrlFrom(undefined)).toBeNull();
    expect(pictureUrlFrom("")).toBeNull();
    expect(pictureUrlFrom("{not json")).toBeNull();
    expect(pictureUrlFrom("http://example.com/p.jpg")).toBeNull();
    expect(pictureUrlFrom("javascript:alert(1)")).toBeNull();
    expect(pictureUrlFrom(JSON.stringify({ data: {} }))).toBeNull();
  });
});

describe("providerFrom", () => {
  it("finds the linked provider, Google first", () => {
    expect(providerFrom(JSON.stringify([{ providerName: "Facebook" }]))).toBe("Facebook");
    expect(providerFrom(JSON.stringify([{ providerName: "Facebook" }, { providerName: "Google" }]))).toBe("Google");
  });

  it("returns null without a social identity", () => {
    expect(providerFrom(undefined)).toBeNull();
    expect(providerFrom("[]")).toBeNull();
    expect(providerFrom("oops")).toBeNull();
  });
});

describe("squareCrop", () => {
  it("centers the square on the longer side", () => {
    expect(squareCrop(400, 300)).toEqual({ sx: 50, sy: 0, side: 300 });
    expect(squareCrop(300, 500)).toEqual({ sx: 0, sy: 100, side: 300 });
    expect(squareCrop(256, 256)).toEqual({ sx: 0, sy: 0, side: 256 });
  });
});

describe("fitWithin", () => {
  it("scales the longer side down to the limit, never up", () => {
    expect(fitWithin(4000, 3000, 1080)).toEqual({ width: 1080, height: 810 });
    expect(fitWithin(600, 800, 1080)).toEqual({ width: 600, height: 800 });
  });
});
