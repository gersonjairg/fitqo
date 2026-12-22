import { afterEach, describe, expect, it, vi } from "vitest";
import { createGeminiProvider, extractText } from "./gemini.js";
import { ProviderError, ProviderRateLimitError, getVisionProvider, parseModels } from "./index.js";

const request = { image: { base64: "aGVsbG8=", mimeType: "image/jpeg" }, prompt: "p", timeoutMs: 10_000 };

const reply = (status: number, body: unknown) =>
  new Response(typeof body === "string" ? body : JSON.stringify(body), { status });

const ok = (text: string) => reply(200, { candidates: [{ content: { parts: [{ text }] } }] });

/** Each call to fetch returns the next response in the list. */
function mockFetch(...responses: Response[]) {
  const fetchMock = vi.fn();
  for (const r of responses) fetchMock.mockResolvedValueOnce(r);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getVisionProvider", () => {
  it("defaults to Gemini", () => {
    expect(getVisionProvider({ GEMINI_API_KEY: "k" }).name).toBe("gemini");
  });

  it("requires the provider's key", () => {
    expect(() => getVisionProvider({ AI_PROVIDER: "gemini" })).toThrow("GEMINI_API_KEY");
  });

  it("rejects unknown providers", () => {
    expect(() => getVisionProvider({ AI_PROVIDER: "acme" })).toThrow('Unknown AI_PROVIDER "acme"');
  });
});

describe("parseModels", () => {
  it("splits and trims a comma-separated list", () => {
    expect(parseModels(" a , b,,", ["x"])).toEqual(["a", "b"]);
  });

  it("falls back to the defaults when empty", () => {
    expect(parseModels(undefined, ["x"])).toEqual(["x"]);
    expect(parseModels(" , ", ["x"])).toEqual(["x"]);
  });
});

describe("Gemini provider", () => {
  it("sends the image and prompt and returns the text answer", async () => {
    const fetchMock = mockFetch(
      reply(200, { candidates: [{ content: { parts: [{ text: '{"isFood":' }, { text: "false}" }] } }] }),
    );
    const text = await createGeminiProvider("key", ["model-x"]).generate(request);

    expect(text).toBe('{"isFood":false}');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("/models/model-x:generateContent");
    expect(init.headers["x-goog-api-key"]).toBe("key");
    const body = JSON.parse(init.body);
    expect(body.contents[0].parts[0].inline_data).toEqual({ mime_type: "image/jpeg", data: "aGVsbG8=" });
    expect(body.contents[0].parts[1].text).toBe("p");
  });

  it("falls back to the next model when one is overloaded", async () => {
    const fetchMock = mockFetch(reply(503, "high demand"), ok("{}"));
    const text = await createGeminiProvider("key", ["busy-model", "spare-model"]).generate(request);

    expect(text).toBe("{}");
    expect(fetchMock.mock.calls[0][0]).toContain("/busy-model:");
    expect(fetchMock.mock.calls[1][0]).toContain("/spare-model:");
  });

  it("reports a rate limit when every model is busy", async () => {
    mockFetch(reply(429, "quota"), reply(503, "high demand"));
    await expect(createGeminiProvider("key", ["a", "b"]).generate(request)).rejects.toBeInstanceOf(
      ProviderRateLimitError,
    );
  });

  it("treats a timeout as overloaded and tries the next model", async () => {
    const timeout = Object.assign(new Error("aborted"), { name: "TimeoutError" });
    const fetchMock = vi.fn().mockRejectedValueOnce(timeout).mockResolvedValueOnce(ok("{}"));
    vi.stubGlobal("fetch", fetchMock);
    await expect(createGeminiProvider("key", ["slow", "fast"]).generate(request)).resolves.toBe("{}");
  });

  it("does not retry on errors that another model would not fix", async () => {
    const fetchMock = mockFetch(reply(403, "API key not valid"));
    await expect(createGeminiProvider("key", ["a", "b"]).generate(request)).rejects.toBeInstanceOf(
      ProviderError,
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("Gemini provider, text only", () => {
  it("sends only the prompt when there is no image", async () => {
    const fetchMock = mockFetch(ok("{}"));
    await createGeminiProvider("key", ["m"]).generate({ prompt: "2 huevos", timeoutMs: 10_000 });
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.contents[0].parts).toEqual([{ text: "2 huevos" }]);
  });
});

describe("extractText", () => {
  it("returns an empty string for unexpected shapes", () => {
    expect(extractText({})).toBe("");
    expect(extractText(null)).toBe("");
  });
});
