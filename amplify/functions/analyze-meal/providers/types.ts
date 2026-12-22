/**
 * Contract every AI vision provider implements. The handler only talks to
 * this interface: adding a provider (Bedrock, OpenAI, ...) means one new file
 * in this folder plus a line in index.ts, with no change to the app or the
 * GraphQL schema.
 */

export interface VisionRequest {
  /** Optional photo: base64 bytes (no data: prefix) and its MIME type. */
  image?: { base64: string; mimeType: string };
  /** Instructions that ask for the MealAnalysis JSON (see helpers.ts). */
  prompt: string;
  /** Abort after this long; AppSync stops waiting at 30 s. */
  timeoutMs: number;
}

export interface VisionProvider {
  readonly name: string;
  /** Returns the model's raw text answer; parsing is shared (helpers.ts). */
  generate(request: VisionRequest): Promise<string>;
}

/** The provider's quota or rate limit was hit: the app tells the user to retry later. */
export class ProviderRateLimitError extends Error {
  constructor(provider: string, detail?: string) {
    super(`${provider} rate limit${detail ? `: ${detail}` : ""}`);
    this.name = "ProviderRateLimitError";
  }
}

/** Any other provider failure (bad key, outage, invalid answer...). */
export class ProviderError extends Error {
  constructor(provider: string, detail?: string) {
    super(`${provider} error${detail ? `: ${detail}` : ""}`);
    this.name = "ProviderError";
  }
}
