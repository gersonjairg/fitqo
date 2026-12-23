"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { associateWebAuthnCredential, getCurrentUser } from "aws-amplify/auth";
import "@/lib/amplify-config";
import { getAuthErrorMessage } from "@/lib/auth/errors";
import {
  dismissPrompt,
  hasPasskeyHere,
  isPasskeyAlreadyHereError,
  isPromptDismissed,
  markPasskeyHere,
  isWebAuthnSupported,
  setLastEmail,
  shouldShowPasskeyPrompt,
} from "@/lib/auth/passkey";

type Toast = { kind: "ok" | "error"; text: string };

/**
 * Bottom sheet offering to enable Face ID / fingerprint login. Self-contained:
 * it decides on its own whether to appear and renders nothing otherwise.
 */
export function PasskeyPrompt() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function check() {
      const supported = isWebAuthnSupported();
      if (!supported) return;
      const { signInDetails } = await getCurrentUser();
      const loginId = signInDetails?.loginId;
      // Keep the "last email" hint fresh for passkey login on the next visit.
      if (loginId) setLastEmail(loginId);
      if (
        !cancelled &&
        shouldShowPasskeyPrompt({
          supported,
          dismissed: isPromptDismissed(),
          registeredHere: hasPasskeyHere(),
          hasLoginId: !!loginId,
        })
      ) {
        setOpen(true);
      }
    }
    // The prompt is optional: any failure just means it stays hidden.
    check().catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  async function handleActivate() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await associateWebAuthnCredential();
      markPasskeyHere();
      setOpen(false);
      setToast({ kind: "ok", text: "Face ID activado ✓" });
    } catch (err) {
      if (isPasskeyAlreadyHereError(err)) {
        // Already set up here (e.g. synced from another device): nothing to do.
        markPasskeyHere();
        setOpen(false);
        setToast({ kind: "ok", text: "Face ID ya está activo en este dispositivo ✓" });
        return;
      }
      setError(getAuthErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function handleDismiss() {
    dismissPrompt();
    setOpen(false);
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60"
              onClick={handleDismiss}
            />
            <motion.div
              key="sheet"
              role="dialog"
              aria-modal="true"
              aria-label="Activar Face ID o huella"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 320 }}
              className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-lg rounded-t-3xl border border-zinc-800/60 bg-zinc-900 px-6 pb-8 pt-3 shadow-2xl"
            >
              <div className="mx-auto mb-5 h-1.5 w-10 rounded-full bg-zinc-700" />
              <h2 className="text-lg font-bold text-white text-center">
                ¿Entrar más rápido la próxima vez?
              </h2>
              <p className="mt-2 text-sm text-zinc-400 text-center">
                Activa Face ID o huella
              </p>
              {error && (
                <p role="alert" className="mt-3 text-sm text-red-400 text-center">
                  {error}
                </p>
              )}
              <div className="mt-6 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={handleActivate}
                  disabled={busy}
                  className="rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 disabled:opacity-60 text-white font-bold text-base py-4 transition-colors shadow-sm"
                >
                  {busy ? "Activando…" : "Activar"}
                </button>
                <button
                  type="button"
                  onClick={handleDismiss}
                  disabled={busy}
                  className="rounded-2xl py-3 text-sm font-medium text-zinc-400 active:text-zinc-200 transition-colors"
                >
                  Ahora no
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            key="toast"
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed inset-x-0 bottom-24 z-50 mx-auto w-fit rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-lg"
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
