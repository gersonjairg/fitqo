import type { SocialProvider } from "./providers";

/** Thrown by the pre sign-up Lambda after linking a social identity. */
export const LINKED_RETRY_MARKER = "FITQO_LINKED_RETRY";

const PROVIDER_KEY = "fitqo:social-provider";
const RETRY_KEY = "fitqo:social-retried";

/** Rejections from the pre sign-up Lambda, as `?error=` values for /login. */
const REJECTIONS = {
  FITQO_FACEBOOK_NOT_LINKED: "facebook-not-linked",
  FITQO_EMAIL_NOT_VERIFIED: "email-not-verified",
} as const;

export type SocialRejection = (typeof REJECTIONS)[keyof typeof REJECTIONS];

function hasMarker(message: unknown, marker: string): boolean {
  if (typeof message !== "string" || !message) return false;
  if (message.includes(marker)) return true;
  try {
    return decodeURIComponent(message.replace(/\+/g, " ")).includes(marker);
  } catch {
    return false;
  }
}

/** True when a (possibly URL-encoded) failure message carries the retry marker. */
export function isLinkedRetryMessage(message: unknown): boolean {
  return hasMarker(message, LINKED_RETRY_MARKER);
}

/** Why the pre sign-up Lambda refused a social sign-in, if it did. */
export function socialRejectionOf(message: unknown): SocialRejection | null {
  for (const [marker, reason] of Object.entries(REJECTIONS)) {
    if (hasMarker(message, marker)) return reason;
  }
  return null;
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
