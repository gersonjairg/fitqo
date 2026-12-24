"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { getCurrentUser, signInWithRedirect } from "aws-amplify/auth";
import { Button } from "@/components/ui/button";
import { getAuthErrorMessage } from "@/lib/auth/errors";
import {
  type OtpMode,
  codeLength,
  resendCode,
  startEmailLogin,
  startPasskeyLogin,
  submitCode,
} from "@/lib/auth/email-otp";
import { getLastEmail, isWebAuthnSupported, setLastEmail } from "@/lib/auth/passkey";
import { type SocialProvider, getEnabledSocialProviders } from "@/lib/auth/providers";
import { rememberSocialProvider } from "@/lib/auth/social-retry";
import outputs from "../../../../amplify_outputs.json";
import "@/lib/amplify-config";

const RESEND_SECONDS = 30;
const INPUT_CLASS =
  "w-full rounded-2xl bg-zinc-900 border border-zinc-800/60 text-white placeholder-zinc-500 px-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition";
const BUTTON_CLASS =
  "w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-2xl min-h-[52px] text-sm transition-colors shadow-sm";

const SOCIAL_PROVIDERS = getEnabledSocialProviders(outputs);

/** Messages for the OAuth callback's ?error= values. */
const SOCIAL_ERRORS: Record<string, string> = {
  social: "No pudimos iniciar sesión con esa cuenta. Intenta de nuevo.",
  "facebook-not-linked":
    "Ese Facebook no está vinculado a Fitqo. Entra con tu correo y vincúlalo en Perfil; tu Facebook debe usar el mismo correo.",
  "email-not-verified": "Google no ha verificado ese correo. Entra con tu correo y el código que te enviamos.",
};

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.88v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z" />
    </svg>
  );
}

const noopSubscribe = () => () => {};
const getSearch = () => window.location.search;

function FaceIdIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" />
      <path d="M9 10v1M15 10v1M12 10v3h-1M9 15c.8.8 1.8 1.2 3 1.2s2.2-.4 3-1.2" />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [mode, setMode] = useState<OtpMode | null>(null);
  const digitCount = mode ? codeLength(mode) : 6;
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [passkeyError, setPasskeyError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [useOtherEmail, setUseOtherEmail] = useState(false);

  const submittingRef = useRef(false);
  // localStorage / WebAuthn are client-only: null/false during SSR and hydration.
  const lastEmail = useSyncExternalStore(noopSubscribe, getLastEmail, () => null);
  const webAuthnSupported = useSyncExternalStore(noopSubscribe, isWebAuthnSupported, () => false);
  // The OAuth callback page sends failures here as ?error=social (client-only read).
  const search = useSyncExternalStore(noopSubscribe, getSearch, () => "");
  const socialError = SOCIAL_ERRORS[new URLSearchParams(search).get("error") ?? ""] ?? null;
  const showPasskey = !!lastEmail && webAuthnSupported && !useOtherEmail;

  const finishSignIn = (address: string) => {
    setLastEmail(address);
    router.replace("/dashboard");
  };

  // Already signed in (e.g. opened /login from a bookmark): go to the app.
  useEffect(() => {
    let cancelled = false;
    getCurrentUser()
      .then(() => {
        if (!cancelled) router.replace("/dashboard");
      })
      .catch(() => {
        // Not signed in: stay on the login screen.
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleEmail = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setPasskeyError(null);
    setLoading(true);
    try {
      const res = await startEmailLogin(email);
      if (res.status === "signedIn") {
        finishSignIn(email);
        return;
      }
      setMode(res.mode);
      setCode("");
      setCooldown(RESEND_SECONDS);
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handlePasskey = async () => {
    if (loading || !lastEmail) return;
    setPasskeyError(null);
    setNotice(null);
    setLoading(true);
    try {
      const res = await startPasskeyLogin(lastEmail);
      if (res.status === "signedIn") {
        finishSignIn(lastEmail);
        return;
      }
      // No passkey for this account: Cognito already sent an email code.
      setEmail(lastEmail);
      setMode(res.mode);
      setCode("");
      setCooldown(RESEND_SECONDS);
      setNotice("No encontramos Face ID para esta cuenta. Te enviamos un código por correo.");
    } catch (err) {
      setPasskeyError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const verify = async (value: string) => {
    if (!mode || submittingRef.current) return;
    submittingRef.current = true;
    setError(null);
    setLoading(true);
    try {
      const signedIn = await submitCode(mode, email, value);
      if (signedIn) {
        finishSignIn(email);
        return;
      }
      // Account confirmed but auto sign-in was unavailable: request a login code.
      const res = await startEmailLogin(email);
      if (res.status === "signedIn") {
        finishSignIn(email);
        return;
      }
      setMode(res.mode);
      setCode("");
      setCooldown(RESEND_SECONDS);
      setError("Correo verificado. Te enviamos un nuevo código para entrar.");
    } catch (err) {
      setError(getAuthErrorMessage(err));
      setCode("");
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  const handleCodeChange = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, digitCount);
    setCode(digits);
    if (digits.length === digitCount) void verify(digits);
  };

  const handleResend = async () => {
    if (!mode || cooldown > 0) return;
    setError(null);
    try {
      setMode(await resendCode(mode, email));
      setCooldown(RESEND_SECONDS);
    } catch (err) {
      setError(getAuthErrorMessage(err));
    }
  };

  const handleSocial = async (provider: SocialProvider) => {
    setError(null);
    setNotice(null);
    rememberSocialProvider(provider, true);
    try {
      await signInWithRedirect({ provider });
    } catch (err) {
      setError(getAuthErrorMessage(err));
    }
  };

  const backToEmail = () => {
    setMode(null);
    setCode("");
    setError(null);
    setNotice(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="bg-zinc-900/50 backdrop-blur border border-zinc-800/60 rounded-3xl p-6 shadow-xl shadow-black/20"
    >
      <div className="mb-6 text-center">
        <span className="text-2xl font-bold text-emerald-500 tracking-tight">Fitqo</span>
        <h1 className="mt-2 text-xl font-semibold text-white">
          {mode ? "Revisa tu correo" : "Entra o crea tu cuenta"}
        </h1>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {mode === null ? (
          <motion.div
            key="email"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
          >
            {showPasskey && (
              <>
                <div className="space-y-2 text-center">
                  <Button
                    type="button"
                    disabled={loading}
                    onClick={handlePasskey}
                    className={`${BUTTON_CLASS} flex items-center justify-center gap-2`}
                  >
                    <FaceIdIcon />
                    {loading ? "Verificando…" : "Entrar con Face ID o huella"}
                  </Button>
                  <p className="text-xs text-zinc-400 break-all">como {lastEmail}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setUseOtherEmail(true);
                      setPasskeyError(null);
                    }}
                    className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
                  >
                    Usar otro correo
                  </button>
                  {passkeyError && (
                    <p role="alert" className="text-sm text-red-400">
                      {passkeyError}
                    </p>
                  )}
                </div>
                <div className="my-5 flex items-center gap-3">
                  <div className="h-px flex-1 bg-zinc-800" />
                  <span className="text-xs text-zinc-500">o usa un código por correo</span>
                  <div className="h-px flex-1 bg-zinc-800" />
                </div>
              </>
            )}
            <form onSubmit={handleEmail} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="email" className="block text-sm font-medium text-zinc-300">
                  Correo electrónico
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={INPUT_CLASS}
                  placeholder="tu@correo.com"
                />
              </div>

              {notice && (
                <p role="status" className="text-sm text-emerald-400 text-center">
                  {notice}
                </p>
              )}
              {(error || socialError) && (
                <p role="alert" className="text-sm text-red-400 text-center">
                  {error ?? socialError}
                </p>
              )}

              <Button type="submit" disabled={loading} className={BUTTON_CLASS}>
                {loading ? "Enviando código…" : "Continuar con correo"}
              </Button>
            </form>

            {SOCIAL_PROVIDERS.length > 0 && (
              <>
                <div className="my-5 flex items-center gap-3">
                  <div className="h-px flex-1 bg-zinc-800" />
                  <span className="text-xs text-zinc-500">o</span>
                  <div className="h-px flex-1 bg-zinc-800" />
                </div>
                <div className="space-y-3">
                  {SOCIAL_PROVIDERS.includes("Google") && (
                    <button
                      type="button"
                      onClick={() => handleSocial("Google")}
                      className="flex min-h-[52px] w-full items-center justify-center gap-3 rounded-2xl bg-white text-sm font-medium text-zinc-900 transition-colors active:bg-zinc-200 shadow-sm"
                    >
                      <GoogleIcon />
                      Continuar con Google
                    </button>
                  )}
                  {SOCIAL_PROVIDERS.includes("Facebook") && (
                    <button
                      type="button"
                      onClick={() => handleSocial("Facebook")}
                      className="flex min-h-[52px] w-full items-center justify-center gap-3 rounded-2xl bg-[#1877F2] text-sm font-medium text-white transition-colors active:bg-[#1465d0] shadow-sm"
                    >
                      <FacebookIcon />
                      Continuar con Facebook
                    </button>
                  )}
                </div>
              </>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="code"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            {/* The email on its own line, never split: a very long one is cut with "…". */}
            <p className="text-sm text-zinc-400 text-center">
              Te enviamos un código a
              <span
                className="block truncate font-medium text-zinc-200"
                title={email.trim().toLowerCase()}
              >
                {email.trim().toLowerCase()}
              </span>
            </p>
            {notice && (
              <p role="status" className="text-sm text-emerald-400 text-center">
                {notice}
              </p>
            )}
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              maxLength={digitCount}
              aria-label={`Código de ${digitCount} dígitos`}
              value={code}
              disabled={loading}
              onChange={(e) => handleCodeChange(e.target.value)}
              className={`${INPUT_CLASS} text-center text-2xl font-semibold ${digitCount > 6 ? "tracking-[0.3em]" : "tracking-[0.5em]"}`}
              placeholder={"·".repeat(digitCount)}
            />

            {error && (
              <p role="alert" className="text-sm text-red-400 text-center">
                {error}
              </p>
            )}

            <Button
              type="button"
              disabled={loading || code.length !== digitCount}
              onClick={() => verify(code)}
              className={BUTTON_CLASS}
            >
              {loading ? "Verificando…" : "Verificar"}
            </Button>

            <div className="flex items-center justify-between text-sm">
              <button
                type="button"
                onClick={backToEmail}
                className="text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                Cambiar correo
              </button>
              <button
                type="button"
                onClick={handleResend}
                disabled={cooldown > 0}
                className="text-emerald-400 hover:text-emerald-300 disabled:text-zinc-600 transition-colors"
              >
                {cooldown > 0 ? `Reenviar código (${cooldown}s)` : "Reenviar código"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
