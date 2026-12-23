"use client";

import { Fragment } from "react";
import { useRouter } from "next/navigation";

/**
 * Next.js (cacheComponents) keeps up to 3 visited pages alive but hidden, with
 * their state. That is wrong for one-shot flows (log a meal, save a workout):
 * coming back showed "Preparando foto…", "Guardando…" or a consumed draft.
 * Keyed on bfcacheId, the page starts fresh on every link/push navigation and
 * still restores its state on browser back/forward.
 */
export function FreshOnNavigation({ children }: { children: React.ReactNode }) {
  const { bfcacheId } = useRouter();
  return <Fragment key={bfcacheId}>{children}</Fragment>;
}
