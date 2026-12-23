import { randomInt } from "node:crypto";

/** Marker thrown by the handler so the frontend can retry the sign-in once. */
export const LINKED_RETRY_MARKER = "FITQO_LINKED_RETRY";
/** Facebook sign-in for an account that hasn't linked Facebook from its profile. */
export const FACEBOOK_NOT_LINKED_MARKER = "FITQO_FACEBOOK_NOT_LINKED";
/** The provider didn't confirm that the user owns the email. */
export const EMAIL_NOT_VERIFIED_MARKER = "FITQO_EMAIL_NOT_VERIFIED";

/**
 * Custom user attribute a signed-in user sets (epoch ms, ~10 min ahead) right
 * before signing in with Facebook from their profile: "link the Facebook
 * account that signs in next to me". Only the account owner can set it.
 */
export const PENDING_FACEBOOK_LINK_ATTRIBUTE = "custom:link_facebook";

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
  Attributes?: { Name?: string; Value?: string }[];
}

export type LinkDecision =
  | { action: "link"; nativeUsername: string; clearPendingLink: boolean }
  | { action: "create-and-link"; deleteUsernames: string[] }
  | { action: "reject"; marker: string };

function attribute(user: ListedUser, name: string): string | undefined {
  return user.Attributes?.find((a) => a.Name === name)?.Value;
}

/**
 * What to do with a first-time social sign-in, given the Cognito users that
 * share its email. Linking hands the social identity the whole account, so it
 * only happens when the user's ownership of the email is proven:
 * - Google: only when Google says the email is verified. Then it links to the
 *   CONFIRMED native user (whose email was proven by a code), or creates one;
 *   UNCONFIRMED native users are deleted first, since anyone can start a
 *   sign-up with someone else's email.
 * - Facebook reports no verification at all: it never creates or links on its
 *   own. It links only to a CONFIRMED native user that asked for it from its
 *   profile in the last minutes (PENDING_FACEBOOK_LINK_ATTRIBUTE).
 */
export function decideLink(input: {
  providerName: string;
  emailVerified: string | undefined;
  users: ListedUser[] | undefined;
  now: number;
}): LinkDecision {
  const native = (input.users ?? []).filter((u) => !!u.Username && u.UserStatus !== "EXTERNAL_PROVIDER");
  const confirmed = native.find((u) => u.UserStatus === "CONFIRMED");

  if (input.providerName === "Google") {
    if (input.emailVerified !== "true") return { action: "reject", marker: EMAIL_NOT_VERIFIED_MARKER };
    if (confirmed) return { action: "link", nativeUsername: confirmed.Username as string, clearPendingLink: false };
    return { action: "create-and-link", deleteUsernames: native.map((u) => u.Username as string) };
  }

  if (input.providerName === "Facebook" && confirmed) {
    const until = Number(attribute(confirmed, PENDING_FACEBOOK_LINK_ATTRIBUTE));
    if (Number.isFinite(until) && until > input.now) {
      return { action: "link", nativeUsername: confirmed.Username as string, clearPendingLink: true };
    }
  }
  return { action: "reject", marker: FACEBOOK_NOT_LINKED_MARKER };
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
