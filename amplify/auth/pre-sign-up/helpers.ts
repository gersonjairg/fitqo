import { randomInt } from "node:crypto";

/** Marker thrown by the handler so the frontend can retry the sign-in once. */
export const LINKED_RETRY_MARKER = "FITQO_LINKED_RETRY";

const PROVIDER_NAMES: Record<string, string> = {
  google: "Google",
  facebook: "Facebook",
};

export interface FederatedIdentity {
  providerName: string;
  providerUserId: string;
}

/**
 * Cognito names federated users `<provider>_<id>` (e.g. `google_1032...`).
 * AdminLinkProviderForUser needs the provider name capitalized (`Google`).
 */
export function parseFederatedUserName(userName: string): FederatedIdentity | null {
  const separator = userName.indexOf("_");
  if (separator <= 0) return null;
  const providerName = PROVIDER_NAMES[userName.slice(0, separator).toLowerCase()];
  const providerUserId = userName.slice(separator + 1);
  if (!providerName || !providerUserId) return null;
  return { providerName, providerUserId };
}

export interface ListedUser {
  Username?: string;
  UserStatus?: string;
}

/** Picks an existing native (non-federated) user, preferring CONFIRMED ones. */
export function pickNativeUser<T extends ListedUser>(users: T[] | undefined): T | undefined {
  const native = (users ?? []).filter(
    (u) => !!u.Username && u.UserStatus !== "EXTERNAL_PROVIDER",
  );
  return native.find((u) => u.UserStatus === "CONFIRMED") ?? native[0];
}

/** Masks an email for logs: `jo***@gmail.com`. */
export function maskEmail(email: string): string {
  const [local = "", domain = ""] = email.split("@");
  return `${local.slice(0, 2)}***@${domain}`;
}

const LOWER = "abcdefghijkmnopqrstuvwxyz";
const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const DIGITS = "23456789";
const SYMBOLS = "!@#$%^&*-_=+";

/**
 * Random permanent password satisfying Cognito's default policy (8+ chars with
 * lower, upper, number and symbol). It is never shown or used: sign-in happens
 * through email OTP, passkeys or the social provider.
 */
export function generatePassword(length = 32): string {
  const pools = [LOWER, UPPER, DIGITS, SYMBOLS];
  const all = pools.join("");
  const chars = pools.map((pool) => pool[randomInt(pool.length)]);
  while (chars.length < length) chars.push(all[randomInt(all.length)]);
  // Fisher-Yates shuffle so the guaranteed characters are not at fixed positions.
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}
