/**
 * Pure helpers for passkey (Face ID / fingerprint) login: WebAuthn support
 * detection and the device-local hints kept in localStorage.
 */
export const LAST_EMAIL_KEY = "fitqo:lastEmail";
export const PROMPT_DISMISSED_KEY = "fitqo:passkeyPromptDismissed";
export const PASSKEY_HERE_KEY = "fitqo:passkeyOnThisDevice";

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

/**
 * Whether this device already has a passkey for the user. Cognito lists the
 * account's passkeys but not which device holds each one, so the device keeps
 * its own hint (set after enabling one here, or when the browser says it
 * already has one).
 */
export function hasPasskeyHere(): boolean {
  if (typeof window === "undefined") return false;
  return read(PASSKEY_HERE_KEY) === "1";
}

export function markPasskeyHere(): void {
  if (typeof window === "undefined") return;
  write(PASSKEY_HERE_KEY, "1");
}

/** The browser refused to register because this device already has a passkey. */
export function isPasskeyAlreadyHereError(err: unknown): boolean {
  const name = (err as { name?: string } | null)?.name;
  return name === "PasskeyAlreadyExists" || name === "InvalidStateError";
}

/**
 * Whether to offer enabling a passkey after an email-code sign-in: on every
 * device without one, even if the account has passkeys elsewhere (Face ID on
 * the phone doesn't let the PC in).
 */
export function shouldShowPasskeyPrompt(input: {
  supported: boolean;
  dismissed: boolean;
  /** This device already has a passkey (see hasPasskeyHere). */
  registeredHere: boolean;
  /** Passkey sign-in needs an email login id (not available for social users). */
  hasLoginId: boolean;
}): boolean {
  return input.supported && input.hasLoginId && !input.dismissed && !input.registeredHere;
}
