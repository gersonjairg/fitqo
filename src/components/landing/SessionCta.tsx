"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import outputs from "../../../amplify_outputs.json";

// Amplify keeps the signed-in user's name under this key (cleared on sign-out).
const LAST_USER_KEY = `CognitoIdentityServiceProvider.${outputs.auth.user_pool_client_id}.LastAuthUser`;

const noopSubscribe = () => () => {};
function hasSession(): boolean {
  try {
    return !!window.localStorage.getItem(LAST_USER_KEY);
  } catch {
    return false;
  }
}

/**
 * Header button: "Entrar" for visitors, "Abrir app" for signed-in users.
 * Checks Amplify's stored session key instead of loading Amplify, so the
 * public landing ships none of it. An expired session just lands on /login
 * through the app's AuthGuard.
 */
export function SessionCta() {
  const signedIn = useSyncExternalStore(noopSubscribe, hasSession, () => false);

  return (
    <Link
      href={signedIn ? "/dashboard" : "/login"}
      className="inline-flex h-10 items-center justify-center rounded-2xl bg-emerald-500 px-5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-400 active:bg-emerald-600"
    >
      {signedIn ? "Abrir app" : "Entrar"}
    </Link>
  );
}
