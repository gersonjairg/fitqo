"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Settings } from "lucide-react";
import "@/lib/amplify-config";
import { getMyProfile, type UserProfile } from "@/lib/data/profile";
import { WorkoutGoalSetting } from "@/components/workouts/WorkoutGoalSetting";
import { type MacroKey, macroStyle } from "@/components/meals/Macros";
import { Achievements } from "@/components/profile/Achievements";
import { ProfileData } from "@/components/profile/ProfileData";

function colorsOf(key: MacroKey): { color: string; dot: string } {
  const { text, dot } = macroStyle(key);
  return { color: text, dot };
}

/** "diciembre de 2026" from the profile's creation date. */
function memberSince(createdAt: string | null | undefined): string | null {
  if (!createdAt) return null;
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("es-MX", { month: "long", year: "numeric" });
}

function ProfileSkeleton() {
  return (
    <div className="min-h-dvh bg-zinc-950">
      <div className="max-w-lg mx-auto px-4 pb-8 pt-6 flex flex-col gap-5 animate-pulse">
        <div className="h-20 rounded-3xl bg-zinc-900" />
        <div className="h-32 rounded-3xl bg-zinc-900" />
        <div className="h-40 rounded-3xl bg-zinc-900" />
        <div className="h-72 rounded-3xl bg-zinc-900" />
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loadError, setLoadError] = useState(false);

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
  const since = memberSince(profile.createdAt);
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
      <div className="max-w-lg mx-auto px-4 pb-8 pt-6 flex flex-col gap-6">
        <motion.header {...fadeUp(0)} className="flex items-center gap-4 px-1">
          <div className="size-16 shrink-0 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-2xl font-bold text-emerald-400">
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-bold text-white truncate">{profile.name}</h1>
            <p className="text-sm text-zinc-500 truncate">{since ? `Miembro desde ${since}` : profile.email}</p>
          </div>
          <Link
            href="/profile/settings"
            aria-label="Ajustes"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-zinc-900 border border-zinc-800/60 text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors"
          >
            <Settings size={20} aria-hidden />
          </Link>
        </motion.header>

        <motion.div {...fadeUp(0.05)}>
          <Achievements profile={profile} />
        </motion.div>

        <motion.section {...fadeUp(0.1)} className="rounded-3xl bg-zinc-900 border border-zinc-800/60 p-5 shadow-sm">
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

        <motion.div {...fadeUp(0.12)}>
          <WorkoutGoalSetting profile={profile} onSaved={setProfile} />
        </motion.div>

        <motion.div {...fadeUp(0.15)}>
          <ProfileData profile={profile} onSaved={setProfile} />
        </motion.div>
      </div>
    </div>
  );
}
