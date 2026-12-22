import { createGeminiProvider } from "./gemini.js";
import type { VisionProvider } from "./types.js";

export * from "./types.js";

type Env = Record<string, string | undefined>;

/** "a, b" → ["a", "b"]; empty → defaults. */
export function parseModels(value: string | undefined, defaults: string[]): string[] {
  const models = (value ?? "").split(",").map((m) => m.trim()).filter(Boolean);
  return models.length > 0 ? models : defaults;
}

/**
 * Pick the provider from the function's environment (see resource.ts):
 *   AI_PROVIDER  which provider to use (default "gemini")
 *   AI_MODEL     model id, or a comma-separated list tried in order as fallbacks
 *   <PROVIDER>_API_KEY  the provider's key, stored as an Amplify secret
 *
 * To add a provider: implement VisionProvider in a new file and add a case here.
 */
export function getVisionProvider(env: Env): VisionProvider {
  const provider = (env.AI_PROVIDER || "gemini").toLowerCase();
  switch (provider) {
    case "gemini": {
      const apiKey = env.GEMINI_API_KEY;
      if (!apiKey) throw new Error("GEMINI_API_KEY is not configured");
      return createGeminiProvider(apiKey, parseModels(env.AI_MODEL, ["gemini-3.8-flash"]));
    }
    default:
      throw new Error(`Unknown AI_PROVIDER "${provider}"`);
  }
}
