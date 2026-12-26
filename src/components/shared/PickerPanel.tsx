"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";

/**
 * Shell for the app's pickers and edit sheets: a bottom sheet on mobile, a
 * dialog in the middle of the screen on desktop (never falls off-screen,
 * wherever its trigger is).
 */
export function PickerPanel({
  open,
  onClose,
  id,
  label,
  children,
}: {
  open: boolean;
  onClose: () => void;
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            className="fixed inset-0 z-[60] bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden
          />
          <div key="dialog" className="pointer-events-none fixed inset-0 z-[61] flex items-end justify-center lg:items-center lg:p-6">
            <motion.div
              id={id}
              role="dialog"
              aria-modal="true"
              aria-label={label}
              className="pointer-events-auto max-h-[85dvh] w-full overflow-y-auto rounded-t-3xl border-t border-zinc-800 bg-zinc-900 px-5 pt-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] lg:w-[26rem] lg:rounded-3xl lg:border lg:p-6 lg:shadow-2xl"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ type: "spring", damping: 30, stiffness: 320 }}
            >
              <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-zinc-700 lg:hidden" aria-hidden />
              {children}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

/** Chip trigger styles shared by the pickers. */
export function chipClass(active: boolean): string {
  return [
    "flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-50",
    active
      ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
      : "border-zinc-800/60 bg-zinc-900 text-zinc-300 hover:text-zinc-100",
  ].join(" ");
}
