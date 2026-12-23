import type { AppSyncResolverEvent } from "aws-lambda";
import {
  ALLOWED_MIME_TYPES,
  ANALYZE_PROMPT,
  MAX_DESCRIPTION_LENGTH,
  MAX_IMAGE_BASE64_LENGTH,
  LABEL_PROMPT,
  type MealAnalysis,
  type NutritionLabel,
  RATE_LIMITED_ERROR,
  describePrompt,
  parseAnalysis,
  parseLabel,
} from "./helpers.js";
import { ProviderRateLimitError, type VisionRequest, getVisionProvider } from "./providers/index.js";
import { DAILY_LIMIT_ERROR, consumeAiQuota, refundAiQuota } from "./usage.js";
import { aiUsageStore } from "./usage-store.js";

// Leave a margin under AppSync's 30 s request limit.
const PROVIDER_TIMEOUT_MS = 25_000;

type Args = { imageBase64?: string; mimeType?: string; description?: string };

/** Turn a query's arguments into a provider request, validating them. */
function buildRequest(field: string, args: Args): Omit<VisionRequest, "timeoutMs"> {
  if (field === "estimateFoods") {
    const description = (args.description ?? "").trim();
    if (!description || description.length > MAX_DESCRIPTION_LENGTH) {
      throw new Error("Description is empty or too long");
    }
    return { prompt: describePrompt(description) };
  }

  // analyzeMeal / readNutritionLabel: the photo travels in the request instead of being read from
  // S3, so the function needs no storage access and only sees the caller's photo.
  const { imageBase64 = "", mimeType = "" } = args;
  if (!(ALLOWED_MIME_TYPES as readonly string[]).includes(mimeType)) {
    throw new Error("Unsupported image type");
  }
  if (!imageBase64 || imageBase64.length > MAX_IMAGE_BASE64_LENGTH) {
    throw new Error("Image is empty or too large");
  }
  return {
    image: { base64: imageBase64, mimeType },
    prompt: field === "readNutritionLabel" ? LABEL_PROMPT : ANALYZE_PROMPT,
  };
}

// Amplify's function resolver puts fieldName at the top level; a plain
// AppSync Lambda resolver puts it under info. Accept both.
type Event = Partial<AppSyncResolverEvent<Args>> & { arguments: Args; fieldName?: string };

/** The signed-in user's id (Cognito sub); the queries require a user pool login. */
function userIdOf(event: Event): string {
  const identity = event.identity as { sub?: string } | null | undefined;
  if (!identity?.sub) throw new Error("Unauthorized");
  return identity.sub;
}

/**
 * Serves three queries with the same AI provider:
 * - analyzeMeal: a meal photo (base64, already resized by the client)
 * - estimateFoods: a text description ("2 tazas de arroz")
 *   → both return the foods with estimated grams, calories and macros
 * - readNutritionLabel: a photo of a packaged product's label → one serving
 */
export const handler = async (event: Event): Promise<MealAnalysis | NutritionLabel> => {
  const field = event.fieldName ?? event.info?.fieldName ?? "analyzeMeal";
  const request = buildRequest(field, event.arguments);
  const userId = userIdOf(event);

  // Count the request before paying for it; a full day answers with a stable code.
  // Internal failures (DynamoDB, missing config) are logged, never sent to the client.
  let allowed: boolean;
  let provider: ReturnType<typeof getVisionProvider>;
  try {
    allowed = await consumeAiQuota(aiUsageStore, userId);
    provider = getVisionProvider(process.env);
  } catch (error) {
    console.error(`${field}: setup failed:`, error instanceof Error ? error.message : error);
    throw new Error("Meal analysis failed");
  }
  if (!allowed) {
    console.log(`${field}: daily limit reached`);
    throw new Error(DAILY_LIMIT_ERROR);
  }

  let text: string;
  try {
    text = await provider.generate({ ...request, timeoutMs: PROVIDER_TIMEOUT_MS });
  } catch (error) {
    // Log the cause (never the image, the text or the key); the client only gets a stable code.
    console.error(`[${provider.name}] ${field}:`, error instanceof Error ? error.message : error);
    // The AI failed, not the user: give the request back.
    await refundAiQuota(aiUsageStore, userId).catch(() => undefined);
    if (error instanceof ProviderRateLimitError) throw new Error(RATE_LIMITED_ERROR);
    throw new Error("Meal analysis failed");
  }

  if (field === "readNutritionLabel") {
    const label = parseLabel(text);
    console.log(`[${provider.name}] ${field} isLabel=${label.isLabel}`);
    return label;
  }
  const analysis = parseAnalysis(text);
  console.log(`[${provider.name}] ${field} isFood=${analysis.isFood} foods=${analysis.foods.length}`);
  return analysis;
};
