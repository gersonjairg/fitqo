"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCurrentUser } from "aws-amplify/auth";
import "@/lib/amplify-config";

/**
 * Header button: "Entrar" for visitors, "Abrir app" for signed-in users.
 * Renders the visitor version on the server and swaps after the session check.
 */
export function SessionCta() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getCurrentUser()
      .then(() => {
        if (!cancelled) setSignedIn(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Link
      href={signedIn ? "/dashboard" : "/login"}
      className="inline-flex h-10 items-center justify-center rounded-2xl bg-emerald-500 px-5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-400 active:bg-emerald-600"
    >
      {signedIn ? "Abrir app" : "Entrar"}
    </Link>
  );
}
