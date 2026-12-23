import {
  autoSignIn,
  confirmSignIn,
  confirmSignUp,
  resendSignUpCode,
  signIn,
  signOut,
  signUp,
} from "aws-amplify/auth";
import "@/lib/amplify-config";

/** Which Cognito flow is waiting for the code. */
export type OtpMode = "signUp" | "signIn";

/**
 * Cognito's codes differ in length: the sign-up confirmation code has 6 digits,
 * the passwordless sign-in code (EMAIL_OTP) has 8.
 */
export function codeLength(mode: OtpMode): number {
  return mode === "signUp" ? 6 : 8;
}

export type StartResult =
  | { status: "code"; mode: OtpMode }
  | { status: "signedIn" };

const SIGN_IN_OPTIONS = {
  authFlowType: "USER_AUTH",
  preferredChallenge: "EMAIL_OTP",
} as const;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function errName(err: unknown): string | undefined {
  return (err as { name?: string } | null)?.name;
}

/** Runs `fn`; if a stale session blocks it, signs out and retries once. */
async function withStaleSessionRetry<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (errName(err) !== "UserAlreadyAuthenticatedException") throw err;
    await signOut();
    return fn();
  }
}

async function startSignIn(email: string): Promise<StartResult> {
  try {
    const res = await withStaleSessionRetry(() =>
      signIn({ username: email, options: SIGN_IN_OPTIONS }),
    );
    if (res.isSignedIn) return { status: "signedIn" };
    if (res.nextStep.signInStep === "CONFIRM_SIGN_IN_WITH_EMAIL_CODE") {
      return { status: "code", mode: "signIn" };
    }
    if (res.nextStep.signInStep === "CONFIRM_SIGN_UP") {
      await resendSignUpCode({ username: email });
      return { status: "code", mode: "signUp" };
    }
    throw new Error("Unsupported sign-in step");
  } catch (err) {
    // Signed up earlier but never confirmed: send a fresh confirmation code.
    if (errName(err) === "UserNotConfirmedException") {
      await resendSignUpCode({ username: email });
      return { status: "code", mode: "signUp" };
    }
    throw err;
  }
}

/**
 * Single entry point for sign-up and sign-in: tries a passwordless sign-up and
 * falls back to an email-code sign-in when the account already exists.
 */
export async function startEmailLogin(rawEmail: string): Promise<StartResult> {
  const email = normalizeEmail(rawEmail);
  try {
    const res = await withStaleSessionRetry(() =>
      signUp({
        username: email,
        options: {
          userAttributes: { email },
          autoSignIn: { authFlowType: "USER_AUTH" },
        },
      }),
    );
    if (res.nextStep.signUpStep === "CONFIRM_SIGN_UP") {
      return { status: "code", mode: "signUp" };
    }
    if (res.isSignUpComplete) return startSignIn(email);
    throw new Error("Unsupported sign-up step");
  } catch (err) {
    if (errName(err) === "UsernameExistsException") return startSignIn(email);
    throw err;
  }
}

export type PasskeyLoginResult =
  | { status: "signedIn" }
  /** No usable passkey: an email code was sent instead. */
  | { status: "code"; mode: OtpMode };

/**
 * Tries a passkey (Face ID / fingerprint) sign-in for `rawEmail`. When the
 * account has no passkey, Cognito answers with another challenge; we continue
 * with the email code so the caller can fall back without a second request.
 * Cancelling the OS prompt throws a `PasskeyAuthenticationCanceled` error.
 */
export async function startPasskeyLogin(rawEmail: string): Promise<PasskeyLoginResult> {
  const email = normalizeEmail(rawEmail);
  try {
    let res = await withStaleSessionRetry(() =>
      signIn({
        username: email,
        options: { authFlowType: "USER_AUTH", preferredChallenge: "WEB_AUTHN" },
      }),
    );
    if (res.isSignedIn) return { status: "signedIn" };
    // Several first factors available and no passkey: pick the email code.
    if (res.nextStep.signInStep === "CONTINUE_SIGN_IN_WITH_FIRST_FACTOR_SELECTION") {
      res = await confirmSignIn({ challengeResponse: "EMAIL_OTP" });
      if (res.isSignedIn) return { status: "signedIn" };
    }
    if (res.nextStep.signInStep === "CONFIRM_SIGN_IN_WITH_EMAIL_CODE") {
      return { status: "code", mode: "signIn" };
    }
    if (res.nextStep.signInStep === "CONFIRM_SIGN_UP") {
      await resendSignUpCode({ username: email });
      return { status: "code", mode: "signUp" };
    }
    throw new Error("Unsupported sign-in step");
  } catch (err) {
    if (errName(err) === "UserNotConfirmedException") {
      await resendSignUpCode({ username: email });
      return { status: "code", mode: "signUp" };
    }
    throw err;
  }
}

/** Verifies the code. Resolves true once the user is signed in. */
export async function submitCode(
  mode: OtpMode,
  rawEmail: string,
  code: string,
): Promise<boolean> {
  const email = normalizeEmail(rawEmail);
  if (mode === "signUp") {
    const res = await confirmSignUp({ username: email, confirmationCode: code });
    if (!res.isSignUpComplete) return false;
    // Auto sign-in only works while the sign-up session is alive; otherwise
    // fall back to a regular email-code sign-in (new code is sent).
    try {
      const signedIn = await autoSignIn();
      return signedIn.isSignedIn;
    } catch {
      return false;
    }
  }
  const res = await confirmSignIn({ challengeResponse: code });
  return res.isSignedIn;
}

/** Sends a new code for the pending flow. May switch mode (returns the new one). */
export async function resendCode(mode: OtpMode, rawEmail: string): Promise<OtpMode> {
  const email = normalizeEmail(rawEmail);
  if (mode === "signUp") {
    await resendSignUpCode({ username: email });
    return "signUp";
  }
  const res = await signIn({ username: email, options: SIGN_IN_OPTIONS });
  return res.nextStep.signInStep === "CONFIRM_SIGN_UP" ? "signUp" : "signIn";
}
