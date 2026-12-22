import type { Schema } from "../../data/resource.js";
import {
  ALLOWED_MIME_TYPES,
  ANALYZE_PROMPT,
  MAX_IMAGE_BASE64_LENGTH,
  RATE_LIMITED_ERROR,
  parseAnalysis,
} from "./helpers.js";
import { ProviderRateLimitError, getVisionProvider } from "./providers/index.js";

// Leave a margin under AppSync's 30 s request limit.
const PROVIDER_TIMEOUT_MS = 25_000;

/**
 * analyzeMeal query: sends the meal photo (base64, already resized by the
 * client) to the configured AI provider and returns the detected foods with
 * estimated macros.
 *
 * The photo travels in the request instead of being read from S3, so the
 * function needs no storage access and can only ever see the caller's photo.
 */
export const handler: Schema["analyzeMeal"]["functionHandler"] = async (event) => {
  const { imageBase64, mimeType } = event.arguments;

  if (!(ALLOWED_MIME_TYPES as readonly string[]).includes(mimeType)) {
    throw new Error("Unsupported image type");
  }
  if (!imageBase64 || imageBase64.length > MAX_IMAGE_BASE64_LENGTH) {
    throw new Error("Image is empty or too large");
  }

  const provider = getVisionProvider(process.env);
  let text: string;
  try {
    text = await provider.analyzeImage({
      imageBase64,
      mimeType,
      prompt: ANALYZE_PROMPT,
      timeoutMs: PROVIDER_TIMEOUT_MS,
    });
  } catch (error) {
    // Log the cause (never the image or the key); the client only gets a stable code.
    console.error(`[${provider.name}]`, error instanceof Error ? error.message : error);
    if (error instanceof ProviderRateLimitError) throw new Error(RATE_LIMITED_ERROR);
    throw new Error("Meal analysis failed");
  }

  const analysis = parseAnalysis(text);
  console.log(`[${provider.name}] isFood=${analysis.isFood} foods=${analysis.foods.length}`);
  return analysis;
};
