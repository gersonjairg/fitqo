"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

/**
 * "Volver" for pages that are opened from inside the app and from outside
 * (e.g. /privacidad). An installed PWA has no browser back button, so this
 * goes back when there is history and to `fallback` when the page was opened
 * directly (new tab, shared link).
 */
export function BackLink({ fallback = "/", label = "Volver" }: { fallback?: string; label?: string }) {
  const router = useRouter();

  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    if (window.history.length > 1) {
      event.preventDefault();
      router.back();
    }
  }

  return (
    <Link
      href={fallback}
      onClick={handleClick}
      className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 py-2 pl-2.5 pr-4 text-sm font-semibold text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-zinc-100 active:scale-95"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label}
    </Link>
  );
}
