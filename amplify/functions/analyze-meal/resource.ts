import { defineFunction, secret } from "@aws-amplify/backend";

/**
 * analyzeMeal custom query handler: meal photo → foods + macros via an AI
 * vision provider (see providers/). Switching provider = change AI_PROVIDER /
 * AI_MODEL here and add that provider's key as a secret.
 *
 * Set the Gemini key per environment: `npx ampx sandbox secret set GEMINI_API_KEY`
 * (sandbox) or Amplify console → Hosting → Secrets (branches).
 */
export const analyzeMeal = defineFunction({
  name: "analyze-meal",
  entry: "./handler.ts",
  // This account caps Lambda memory at 512 MB (see backend.ts).
  memoryMB: 256,
  // AppSync gives up after 30 s; the provider call itself times out at 25 s.
  timeoutSeconds: 30,
  // It is a data resolver and writes the AiUsage table (granted in backend.ts):
  // grouping it with the data stack avoids a circular dependency between the two.
  resourceGroupName: "data",
  environment: {
    AI_PROVIDER: "gemini",
    // Tried in order: when a model is overloaded (503/429/timeout, common on
    // the free tier) the next one answers. Flash-Lite first: fastest and least
    // congested in tests (1-11 s); the Flash models are the fallbacks.
    AI_MODEL: "gemini-3.5-flash-lite,gemini-3.8-flash,gemini-3.5-flash",
    GEMINI_API_KEY: secret("GEMINI_API_KEY"),
  },
});
