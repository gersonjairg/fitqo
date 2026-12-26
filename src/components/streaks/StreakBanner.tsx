"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { type StreakAlert, streakAlert } from "@/lib/streaks/messages";
import type { Streaks } from "@/lib/streaks/streaks";
import { localDateString } from "@/lib/utils/date";
import { Emoji, EmojiText } from "@/components/shared/Emoji";

const DISMISSED_PREFIX = "fitqo:streakAlert:";

function isDismissed(key: string): boolean {
  try {
    return window.localStorage.getItem(DISMISSED_PREFIX + key) === "1";
  } catch {
    return false;
  }
}

function dismiss(key: string) {
  try {
    window.localStorage.setItem(DISMISSED_PREFIX + key, "1");
  } catch {
    // Storage unavailable: it just shows again next time.
  }
}

const TONE: Record<StreakAlert["tone"], string> = {
  celebrate: "border-emerald-500/40 bg-emerald-500/10 text-emerald-100",
  warning: "border-amber-500/40 bg-amber-500/10 text-amber-100",
  info: "border-zinc-700 bg-zinc-900/80 text-zinc-200",
};

/** One message: a milestone just reached, or a streak at risk. */
export function StreakBanner({ streaks }: { streaks: Streaks | null }) {
  const [dismissedNow, setDismissedNow] = useState<string | null>(null);
  // Rendered on the client only (behind AuthGuard): the local hour is safe.
  const alert = streaks ? streakAlert(streaks, new Date().getHours(), localDateString()) : null;
  const visible = alert && alert.key !== dismissedNow && !isDismissed(alert.key) ? alert : null;

  return (
    <AnimatePresence initial={false}>
      {visible && (
        <motion.div
          key={visible.key}
          initial={{ opacity: 0, y: -8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, height: 0, marginTop: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          role="status"
          className={`flex items-start gap-3 rounded-3xl border px-4 py-3.5 ${TONE[visible.tone]}`}
        >
          <Emoji emoji={visible.emoji} size={28} />
          <span className="flex-1 text-sm leading-snug">
            <span className="block font-bold">{visible.title}</span>
            <span className="opacity-80">
              <EmojiText text={visible.body} />
            </span>
          </span>
          <button
            type="button"
            onClick={() => {
              dismiss(visible.key);
              setDismissedNow(visible.key);
            }}
            className="-mr-1 -mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full opacity-60 hover:bg-white/10 hover:opacity-100"
            aria-label="Cerrar aviso"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
