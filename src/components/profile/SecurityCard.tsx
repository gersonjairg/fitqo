"use client";

import { useEffect, useState } from "react";
import {
  associateWebAuthnCredential,
  deleteWebAuthnCredential,
  listWebAuthnCredentials,
  type AuthWebAuthnCredential,
} from "aws-amplify/auth";
import "@/lib/amplify-config";
import { Emoji } from "@/components/shared/Emoji";
import { getAuthErrorMessage } from "@/lib/auth/errors";
import { isPasskeyAlreadyHereError, isWebAuthnSupported, markPasskeyHere } from "@/lib/auth/passkey";

/** Face ID / fingerprint (passkeys): list, add this device, remove. */
export function SecurityCard() {
  const [supported] = useState(isWebAuthnSupported);
  const [credentials, setCredentials] = useState<AuthWebAuthnCredential[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  async function refresh() {
    const { credentials: list } = await listWebAuthnCredentials();
    setCredentials(list);
  }

  useEffect(() => {
    if (!supported) return;
    let cancelled = false;
    listWebAuthnCredentials()
      .then(({ credentials: list }) => {
        if (!cancelled) setCredentials(list);
      })
      .catch(() => {
        if (!cancelled) setCredentials([]);
      });
    return () => {
      cancelled = true;
    };
  }, [supported]);

  async function run(action: () => Promise<void>, okText: string) {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    try {
      await action();
      await refresh();
      setMessage({ kind: "ok", text: okText });
    } catch (err) {
      setMessage({ kind: "error", text: getAuthErrorMessage(err) });
    } finally {
      setBusy(false);
      setConfirmId(null);
    }
  }

  async function addPasskey() {
    await run(async () => {
      try {
        await associateWebAuthnCredential();
      } catch (err) {
        if (isPasskeyAlreadyHereError(err)) markPasskeyHere();
        throw err;
      }
      markPasskeyHere();
    }, "Face ID activado ✓");
  }

  const active = (credentials?.length ?? 0) > 0;

  return (
    <section className="rounded-3xl bg-zinc-900 border border-zinc-800/60 p-5 shadow-sm">
      <h2 className="flex items-center gap-2 text-base font-bold text-white">
        <Emoji emoji="🔐" size={22} />
        Face ID o huella
      </h2>
      {!supported ? (
        <p className="mt-2 text-sm text-zinc-400">
          Este dispositivo o navegador no admite Face ID o huella.
        </p>
      ) : credentials === null ? (
        <div className="mt-3 h-10 rounded-2xl bg-zinc-800/60 animate-pulse" />
      ) : (
        <>
          <p className="mt-1 text-sm text-zinc-400">
            {active
              ? credentials.length === 1
                ? "Face ID o huella activo en 1 dispositivo."
                : `Face ID o huella activo en ${credentials.length} dispositivos.`
              : "Entra más rápido con Face ID o huella."}
          </p>
          {credentials.map((c, i) => {
            const id = c.credentialId ?? String(i);
            const created = c.createdAt
              ? new Date(c.createdAt).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" })
              : null;
            return (
              <div key={id} className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-zinc-950/60 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">
                    {c.friendlyCredentialName || `Dispositivo ${i + 1}`}
                  </p>
                  {created && <p className="text-xs text-zinc-500">Activado el {created}</p>}
                </div>
                {confirmId === id ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setConfirmId(null)}
                      className="text-xs font-medium text-zinc-400 px-2 py-2"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      disabled={busy || !c.credentialId}
                      onClick={() =>
                        run(
                          () => deleteWebAuthnCredential({ credentialId: c.credentialId as string }),
                          "Face ID quitado.",
                        )
                      }
                      className="rounded-xl bg-red-500/15 text-red-400 text-xs font-semibold px-3 py-2 disabled:opacity-60"
                    >
                      {busy ? "Quitando…" : "Sí, quitar"}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setConfirmId(id)}
                    className="shrink-0 text-xs font-semibold text-red-400 px-2 py-2"
                  >
                    Quitar
                  </button>
                )}
              </div>
            );
          })}
          {active ? (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={addPasskey}
                className="mt-4 w-full rounded-2xl bg-zinc-800 hover:bg-zinc-700 active:bg-zinc-700 disabled:opacity-60 text-white font-semibold text-sm py-3.5 transition-colors"
              >
                {busy && !confirmId ? "Activando…" : "Agregar este dispositivo"}
              </button>
              <p className="mt-2 text-xs text-zinc-500 text-center">
                Actívalo en cada teléfono o computadora donde entres.
              </p>
            </>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={addPasskey}
              className="mt-4 w-full rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 disabled:opacity-60 text-white font-bold text-base py-4 transition-colors shadow-sm"
            >
              {busy ? "Activando…" : "Activar Face ID o huella"}
            </button>
          )}
          {message && (
            <p
              role={message.kind === "error" ? "alert" : "status"}
              className={`mt-3 text-sm text-center ${message.kind === "error" ? "text-red-400" : "text-emerald-400"}`}
            >
              {message.text}
            </p>
          )}
        </>
      )}
    </section>
  );
}
