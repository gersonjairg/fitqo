import {
  ProviderError,
  ProviderRateLimitError,
  type VisionProvider,
  type VisionRequest,
} from "./types.js";

/** Extract the text parts of a generateContent response. */
export function extractText(response: unknown): string {
  const candidates = (response as { candidates?: unknown[] } | null)?.candidates;
  const first = Array.isArray(candidates) ? candidates[0] : undefined;
  const parts = (first as { content?: { parts?: unknown[] } } | undefined)?.content?.parts;
  if (!Array.isArray(parts)) return "";
  return parts
    .map((p) => (typeof (p as { text?: unknown }).text === "string" ? (p as { text: string }).text : ""))
    .join("");
}

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";

/** Statuses that mean "this model is busy right now": try the next model. */
const OVERLOADED_STATUSES = new Set([429, 500, 503]);

/**
 * Give the first model most of the time budget but keep some for a fallback,
 * so one slow model does not eat the whole request.
 */
const FIRST_ATTEMPT_SHARE = 0.6;

class Overloaded extends Error {}

async function callModel(
  apiKey: string,
  model: string,
  { image, prompt }: VisionRequest,
  timeoutMs: number,
): Promise<string> {
  let response: Response;
  try {
    response = await fetch(`${ENDPOINT}/${model}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              ...(image ? [{ inline_data: { mime_type: image.mimeType, data: image.base64 } }] : []),
              { text: prompt },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.2,
          // Identifying food needs no long reasoning; low thinking cuts latency a lot.
          thinkingConfig: { thinkingLevel: "low" },
        },
      }),
    });
  } catch (error) {
    // A timeout means the model is too slow right now; network errors are real failures.
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new Overloaded(`${model}: timeout after ${timeoutMs} ms`);
    }
    throw new ProviderError("gemini", `${model}: ${error instanceof Error ? error.message : error}`);
  }

  if (!response.ok) {
    // Gemini's message helps debugging; it never contains the key or the image.
    const detail = (await response.text().catch(() => "")).replace(/\s+/g, " ").slice(0, 300);
    if (OVERLOADED_STATUSES.has(response.status)) {
      throw new Overloaded(`${model}: HTTP ${response.status} ${detail}`);
    }
    throw new ProviderError("gemini", `${model}: HTTP ${response.status} ${detail}`);
  }
  return extractText(await response.json());
}

/**
 * Google Gemini via the generateContent REST API (plain fetch, no SDK).
 * `models` are tried in order: when one is overloaded (429/5xx/timeout), the
 * next one gets the remaining time. If every model is busy the caller gets a
 * ProviderRateLimitError, so the app can say "try again in a moment".
 */
export function createGeminiProvider(apiKey: string, models: readonly string[]): VisionProvider {
  if (models.length === 0) throw new Error("No Gemini model configured");
  return {
    name: "gemini",
    async generate(request: VisionRequest) {
      const deadline = Date.now() + request.timeoutMs;
      const busy: string[] = [];
      for (const [i, model] of models.entries()) {
        const remaining = deadline - Date.now();
        if (remaining < 1000) break;
        const isLast = i === models.length - 1;
        const budget = isLast ? remaining : Math.round(remaining * FIRST_ATTEMPT_SHARE);
        try {
          return await callModel(apiKey, model, request, budget);
        } catch (error) {
          if (!(error instanceof Overloaded)) throw error;
          busy.push(error.message);
          console.warn(`[gemini] ${error.message}`);
        }
      }
      throw new ProviderRateLimitError("gemini", busy.join(" | "));
    },
  };
}
