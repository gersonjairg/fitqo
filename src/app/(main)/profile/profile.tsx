"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  associateWebAuthnCredential,
  deleteWebAuthnCredential,
  listWebAuthnCredentials,
  type AuthWebAuthnCredential,
} from "aws-amplify/auth";
import "@/lib/amplify-config";
import { getMyProfile, type UserProfile } from "@/lib/data/profile";
import { getAuthErrorMessage } from "@/lib/auth/errors";
import { isPasskeyAlreadyHereError, isWebAuthnSupported, markPasskeyHere } from "@/lib/auth/passkey";
import { ACTIVITY_OPTIONS, JOB_OPTIONS, GOAL_OPTIONS } from "@/components/onboarding/options";
import { WorkoutGoalSetting } from "@/components/workouts/WorkoutGoalSetting";
import { LinkedAccountsCard } from "@/components/profile/LinkedAccountsCard";
import { type MacroKey, macroStyle } from "@/components/meals/Macros";
import { signOutAndReset } from "@/lib/auth/sign-out";

const SEX_LABEL: Record<string, string> = { male: "Masculino", female: "Femenino", unspecified: "Promedio" };
const LEVEL_LABEL: Record<string, string> = { light: "Ligero", moderate: "Moderado" };

function colorsOf(key: MacroKey): { color: string; dot: string } {
  const { text, dot } = macroStyle(key);
  return { color: text, dot };
}

function labelFor(
  options: { value: string; label: string }[],
  value: string | null | undefined,
): string {
  return options.find((o) => o.value === value)?.label ?? "—";
}

function goalText(p: UserProfile): string {
  const base = labelFor(GOAL_OPTIONS, p.goal);
  if (p.goal === "deficit") return `${base} (${LEVEL_LABEL[p.deficitLevel ?? "light"]}, −${p.deficitLevel === "moderate" ? 500 : 300} kcal)`;
  if (p.goal === "surplus") return `${base} (${LEVEL_LABEL[p.surplusLevel ?? "light"]}, +${p.surplusLevel === "moderate" ? 500 : 300} kcal)`;
  return base;
}

function ProfileSkeleton() {
  return (
    <div className="min-h-dvh bg-zinc-950">
      <div className="max-w-lg mx-auto px-4 pb-8 pt-6 flex flex-col gap-5 animate-pulse">
        <div className="h-20 rounded-3xl bg-zinc-900" />
        <div className="h-40 rounded-3xl bg-zinc-900" />
        <div className="h-72 rounded-3xl bg-zinc-900" />
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-zinc-800/60 last:border-0">
      <span className="text-sm text-zinc-400">{label}</span>
      <span className="text-sm font-semibold text-white text-right">{value}</span>
    </div>
  );
}

function SecurityCard() {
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
      <h2 className="text-base font-bold text-white">Seguridad</h2>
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

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getMyProfile()
      .then((p) => {
        if (cancelled) return;
        if (!p) {
          // No profile yet: the user still has to complete onboarding.
          router.replace("/onboarding");
          return;
        }
        setProfile(p);
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    setSignOutError(null);
    try {
      await signOutAndReset();
    } catch {
      setSignOutError("No pudimos cerrar tu sesión. Inténtalo de nuevo.");
      setSigningOut(false);
    }
  }

  if (loadError) {
    return (
      <div className="min-h-dvh bg-zinc-950 flex flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-sm text-zinc-400">No pudimos cargar tu perfil.</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-2xl bg-emerald-500 active:bg-emerald-600 text-white font-bold text-sm px-6 py-3"
        >
          Reintentar
        </button>
      </div>
    );
  }

  if (!profile) return <ProfileSkeleton />;

  const initial = (profile.name?.trim().charAt(0) || profile.email?.charAt(0) || "?").toUpperCase();
  const targets = [
    { label: "Calorías", value: Math.round(profile.targetCalories ?? 0).toLocaleString("es-MX"), unit: "kcal", color: "text-emerald-400", dot: null },
    { label: "Proteína", value: `${Math.round(profile.targetProtein ?? 0)}`, unit: "g", ...colorsOf("protein") },
    { label: "Carbos", value: `${Math.round(profile.targetCarbs ?? 0)}`, unit: "g", ...colorsOf("carbs") },
    { label: "Grasa", value: `${Math.round(profile.targetFat ?? 0)}`, unit: "g", ...colorsOf("fat") },
  ];

  const fadeUp = (delay: number) => ({
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.35, delay },
  });

  return (
    <div className="min-h-dvh bg-zinc-950">
      <div className="max-w-lg mx-auto px-4 pb-8 pt-6 flex flex-col gap-5">
        <motion.div {...fadeUp(0)} className="flex items-center gap-4 px-1">
          <div className="size-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-2xl font-bold text-emerald-400">
            {initial}
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-white truncate">{profile.name}</h1>
            <p className="text-sm text-zinc-500 truncate">{profile.email}</p>
          </div>
        </motion.div>

        <motion.section {...fadeUp(0.05)} className="rounded-3xl bg-zinc-900 border border-zinc-800/60 p-5 shadow-sm">
          <h2 className="text-base font-bold text-white mb-4">Tu plan diario</h2>
          <div className="grid grid-cols-4 gap-2">
            {targets.map((t) => (
              <div key={t.label} className="flex flex-col items-center rounded-2xl bg-zinc-950/60 py-3">
                <span className={`text-lg font-bold ${t.color}`}>{t.value}</span>
                <span className="text-[10px] text-zinc-500">{t.unit}</span>
                <span className="mt-0.5 flex items-center gap-1 text-[11px] text-zinc-400">
                  {t.dot && <span className={`h-1.5 w-1.5 rounded-full ${t.dot}`} aria-hidden />}
                  {t.label}
                </span>
              </div>
            ))}
          </div>
        </motion.section>

        <motion.section {...fadeUp(0.1)} className="rounded-3xl bg-zinc-900 border border-zinc-800/60 px-5 py-3 shadow-sm">
          <h2 className="text-base font-bold text-white pt-2 pb-1">Tus datos</h2>
          <Row label="Edad" value={`${profile.age} años`} />
          <Row label="Perfil metabólico" value={SEX_LABEL[profile.sex ?? ""] ?? "—"} />
          <Row label="Peso" value={`${profile.weight} kg`} />
          <Row label="Altura" value={`${profile.height} cm`} />
          <Row label="Actividad" value={labelFor(ACTIVITY_OPTIONS, profile.activityLevel)} />
          <Row label="Trabajo" value={labelFor(JOB_OPTIONS, profile.jobType)} />
          <Row label="Objetivo" value={goalText(profile)} />
        </motion.section>

        <motion.div {...fadeUp(0.11)}>
          <WorkoutGoalSetting profile={profile} onSaved={setProfile} />
        </motion.div>

        <motion.div {...fadeUp(0.12)} className="flex flex-col overflow-hidden rounded-3xl border border-zinc-800/60 bg-zinc-900/60">
          {[
            { href: "/profile/products", label: "Mis productos", detail: "Empacados guardados desde su tabla nutricional" },
            { href: "/privacidad", label: "Privacidad", detail: "Qué datos guardamos y cómo se usa la IA" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 border-b border-zinc-800/60 px-4 py-3.5 last:border-0 hover:bg-zinc-800/40"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-zinc-100">{item.label}</span>
                <span className="block text-xs text-zinc-500">{item.detail}</span>
              </span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0 text-zinc-600">
                <path d="M9 6L15 12L9 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          ))}
        </motion.div>

        <motion.div {...fadeUp(0.15)} className="flex flex-col gap-5">
          <SecurityCard />
          <LinkedAccountsCard />
        </motion.div>

        <motion.div {...fadeUp(0.2)} className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => router.push("/onboarding?edit=1")}
            className="rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-white font-bold text-base py-4 transition-colors shadow-sm"
          >
            Actualizar mis datos
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="lg:hidden rounded-2xl bg-zinc-900 border border-zinc-800/60 text-red-400 font-semibold text-base py-4 active:bg-zinc-800 disabled:opacity-60 transition-colors shadow-sm"
          >
            {/* Desktop: in the sidebar (SideNav). */}
            {signingOut ? "Cerrando sesión…" : "Cerrar sesión"}
          </button>
          {signOutError && <p className="lg:hidden text-sm text-red-400 text-center">{signOutError}</p>}
        </motion.div>
      </div>
    </div>
  );
}
