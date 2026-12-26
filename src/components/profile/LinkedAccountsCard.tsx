"use client";

import { useEffect, useState } from "react";
import { fetchUserAttributes, signInWithRedirect, signOut, updateUserAttributes } from "aws-amplify/auth";
import "@/lib/amplify-config";
import outputs from "../../../amplify_outputs.json";
import { getAuthErrorMessage } from "@/lib/auth/errors";
import { getEnabledSocialProviders } from "@/lib/auth/providers";
import { rememberSocialProvider } from "@/lib/auth/social-retry";
import { Emoji } from "@/components/shared/Emoji";

const FACEBOOK_ENABLED = getEnabledSocialProviders(outputs).includes("Facebook");
/** How long the link request stays valid (it is used by the very next Facebook sign-in). */
const LINK_WINDOW_MS = 10 * 60_000;

/** Providers linked to this user, from Cognito's `identities` attribute. */
export function linkedProvidersOf(identities: string | undefined): string[] {
  if (!identities) return [];
  try {
    const list = JSON.parse(identities) as { providerName?: string }[];
    return Array.isArray(list) ? list.map((i) => i.providerName ?? "").filter(Boolean) : [];
  } catch {
    return [];
  }
}

/**
 * Link Facebook to this account. Facebook doesn't say whether its email is
 * verified, so it is never linked automatically: the signed-in user asks for
 * it here (a short-lived request on their own Cognito user), then signs in
 * with Facebook, and the pre sign-up trigger links it if the emails match.
 */
export function LinkedAccountsCard() {
  const [linked, setLinked] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!FACEBOOK_ENABLED) return;
    let cancelled = false;
    fetchUserAttributes()
      .then((attrs) => {
        if (!cancelled) setLinked(linkedProvidersOf(attrs.identities).includes("Facebook"));
      })
      .catch(() => {
        if (!cancelled) setLinked(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!FACEBOOK_ENABLED) return null;

  async function linkFacebook() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await updateUserAttributes({
        userAttributes: { "custom:link_facebook": String(Date.now() + LINK_WINDOW_MS) },
      });
      rememberSocialProvider("Facebook", true);
      // Social sign-in needs a signed-out session; it comes back signed in to this same account.
      await signOut();
      await signInWithRedirect({ provider: "Facebook" });
    } catch (err) {
      setError(getAuthErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <section className="rounded-3xl bg-zinc-900 border border-zinc-800/60 p-5 shadow-sm">
      <h2 className="flex items-center gap-2 text-base font-bold text-white">
        <Emoji emoji="🔗" size={22} />
        Cuentas vinculadas
      </h2>
      {linked === null ? (
        <div className="mt-3 h-10 rounded-2xl bg-zinc-800/60 animate-pulse" />
      ) : linked ? (
        <p className="mt-1 text-sm text-zinc-400">Facebook vinculado: puedes entrar con él.</p>
      ) : (
        <>
          <p className="mt-1 text-sm text-zinc-400">
            Vincula Facebook para entrar con él. Te pediremos iniciar sesión en Facebook; debe usar el mismo correo
            que tu cuenta.
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={linkFacebook}
            className="mt-4 w-full rounded-2xl bg-zinc-800 hover:bg-zinc-700 active:bg-zinc-700 disabled:opacity-60 text-white font-semibold text-sm py-3.5 transition-colors"
          >
            {busy ? "Abriendo Facebook…" : "Vincular Facebook"}
          </button>
        </>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-center text-red-400">
          {error}
        </p>
      )}
    </section>
  );
}
