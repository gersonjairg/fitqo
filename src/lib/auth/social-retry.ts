import type { SocialProvider } from "./providers";

/** Thrown by the pre sign-up Lambda after linking a social identity. */
export const LINKED_RETRY_MARKER = "FITQO_LINKED_RETRY";

const PROVIDER_KEY = "fitqo:social-provider";
const RETRY_KEY = "fitqo:social-retried";

/** True when a (possibly URL-encoded) failure message carries the retry marker. */
export function isLinkedRetryMessage(message: unknown): boolean {
  if (typeof message !== "string" || !message) return false;
  if (message.includes(LINKED_RETRY_MARKER)) return true;
  try {
    return decodeURIComponent(message.replace(/\+/g, " ")).includes(LINKED_RETRY_MARKER);
  } catch {
    return false;
  }
}

export function rememberSocialProvider(provider: SocialProvider, userInitiated: boolean): void {
  try {
    sessionStorage.setItem(PROVIDER_KEY, provider);
    if (userInitiated) sessionStorage.removeItem(RETRY_KEY);
  } catch {
    // sessionStorage can be unavailable (private mode): the retry just won't happen.
  }
}

/**
 * Returns the provider to retry with, at most once per user-initiated sign-in
 * (marks the retry as used), or null when there is nothing to retry.
 */
export function consumeSocialRetry(): SocialProvider | null {
  try {
    if (sessionStorage.getItem(RETRY_KEY)) return null;
    const provider = sessionStorage.getItem(PROVIDER_KEY);
    if (provider !== "Google" && provider !== "Facebook") return null;
    sessionStorage.setItem(RETRY_KEY, "1");
    return provider;
  } catch {
    return null;
  }
}

export function clearSocialRetryState(): void {
  try {
    sessionStorage.removeItem(PROVIDER_KEY);
    sessionStorage.removeItem(RETRY_KEY);
  } catch {
    // ignore
  }
}
