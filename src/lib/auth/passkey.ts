/**
 * Pure helpers for passkey (Face ID / fingerprint) login: WebAuthn support
 * detection and the device-local hints kept in localStorage.
 */
export const LAST_EMAIL_KEY = "fitqo:lastEmail";
export const PROMPT_DISMISSED_KEY = "fitqo:passkeyPromptDismissed";

/** True when the browser can run WebAuthn (secure context + PublicKeyCredential). */
export function isWebAuthnSupported(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.isSecureContext !== false &&
    typeof (window as { PublicKeyCredential?: unknown }).PublicKeyCredential !== "undefined"
  );
}

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage unavailable (private mode / quota): the hint is optional.
  }
}

export function getLastEmail(): string | null {
  if (typeof window === "undefined") return null;
  const value = read(LAST_EMAIL_KEY)?.trim();
  return value ? value : null;
}

export function setLastEmail(email: string): void {
  if (typeof window === "undefined") return;
  const value = email.trim().toLowerCase();
  if (value) write(LAST_EMAIL_KEY, value);
}

export function isPromptDismissed(): boolean {
  if (typeof window === "undefined") return false;
  return read(PROMPT_DISMISSED_KEY) === "1";
}

export function dismissPrompt(): void {
  if (typeof window === "undefined") return;
  write(PROMPT_DISMISSED_KEY, "1");
}

/** Whether to offer enabling a passkey after an email-code sign-in. */
export function shouldShowPasskeyPrompt(input: {
  supported: boolean;
  dismissed: boolean;
  credentialCount: number;
  /** Passkey sign-in needs an email login id (not available for social users). */
  hasLoginId: boolean;
}): boolean {
  return (
    input.supported && input.hasLoginId && !input.dismissed && input.credentialCount === 0
  );
}
