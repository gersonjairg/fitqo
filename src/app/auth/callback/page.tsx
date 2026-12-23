"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser, signInWithRedirect } from "aws-amplify/auth";
import { Hub } from "aws-amplify/utils";
// Completes Google/Facebook sign-in when the OAuth redirect lands here.
import "aws-amplify/auth/enable-oauth-listener";
import {
  clearSocialRetryState,
  consumeSocialRetry,
  isLinkedRetryMessage,
  rememberSocialProvider,
  socialRejectionOf,
} from "@/lib/auth/social-retry";
import "@/lib/amplify-config";

const FAILURE_URL = "/login?error=social";

// Dedicated OAuth callback: renders only a loader so the login view never shows.
export default function AuthCallbackPage() {
  const router = useRouter();
  const [linking, setLinking] = useState(false);

  useEffect(() => {
    let done = false;
    const fail = () => {
      if (done) return;
      done = true;
      router.replace(FAILURE_URL);
    };
    // The pre sign-up Lambda links the social identity to the existing user and
    // aborts this attempt with a marker; one automatic retry then signs in.
    const handleFailure = (message: unknown) => {
      if (done) return;
      const rejection = socialRejectionOf(message);
      if (rejection) {
        done = true;
        clearSocialRetryState();
        router.replace(`/login?error=${rejection}`);
        return;
      }
      const provider = isLinkedRetryMessage(message) ? consumeSocialRetry() : null;
      if (!provider) {
        fail();
        return;
      }
      done = true;
      setLinking(true);
      rememberSocialProvider(provider, false);
      signInWithRedirect({ provider }).catch(() => router.replace(FAILURE_URL));
    };

    const stop = Hub.listen("auth", ({ payload }) => {
      if (payload.event === "signInWithRedirect") {
        if (done) return;
        done = true;
        clearSocialRetryState();
        router.replace("/dashboard");
      }
      if (payload.event === "signInWithRedirect_failure") {
        const data = payload.data as { error?: { message?: string } } | undefined;
        handleFailure(data?.error?.message);
      }
    });

    const params = new URLSearchParams(window.location.search);
    // Cognito may also return the failure directly as ?error_description=...
    const urlError = params.get("error_description");
    if (urlError) {
      queueMicrotask(() => handleFailure(urlError));
    } else {
      getCurrentUser()
        .then(() => {
          if (done) return;
          done = true;
          clearSocialRetryState();
          router.replace("/dashboard");
        })
        .catch(() => {});
    }
    return stop;
  }, [router]);

  return (
    <main className="fixed inset-0 flex flex-col items-center justify-center gap-4 bg-zinc-950">
      <div
        className="h-10 w-10 animate-spin rounded-full border-2 border-zinc-800 border-t-emerald-500"
        aria-hidden="true"
      />
      <p role="status" className="text-sm text-zinc-400">
        {linking ? "Vinculando tu cuenta…" : "Iniciando sesión…"}
      </p>
    </main>
  );
}
