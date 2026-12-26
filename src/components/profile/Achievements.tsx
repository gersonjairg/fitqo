"use client";

import { useEffect, useState } from "react";
import type { UserProfile } from "@/lib/data/profile";
import { loadStreaks } from "@/lib/data/streaks";
import type { Streaks } from "@/lib/streaks/streaks";
import { Emoji } from "@/components/shared/Emoji";

function Stat({ emoji, value, label }: { emoji: string; value: number; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-3xl border border-zinc-800/60 bg-zinc-900 px-2 py-4 text-center">
      <Emoji emoji={emoji} size={34} />
      <span className="text-2xl font-extrabold tabular-nums text-white">{value}</span>
      <span className="text-[11px] leading-tight text-zinc-500">{label}</span>
    </div>
  );
}

/** "Tus logros": current and best nutrition streak, and workout weeks in a row. */
export function Achievements({ profile }: { profile: UserProfile }) {
  const [streaks, setStreaks] = useState<Streaks | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadStreaks(profile)
      .then((s) => {
        if (!cancelled) setStreaks(s);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [profile]);

  // Not essential: without data the section simply isn't shown.
  if (failed) return null;

  return (
    <section aria-label="Tus logros" className="flex flex-col gap-3">
      <h2 className="px-1 text-base font-bold text-white">Tus logros</h2>
      {streaks ? (
        <div className="grid grid-cols-3 gap-2">
          <Stat emoji="🔥" value={streaks.nutrition.current.count} label={streaks.nutrition.current.count === 1 ? "día de racha" : "días de racha"} />
          <Stat emoji="🏆" value={streaks.nutrition.best.count} label="mejor racha (días)" />
          <Stat emoji="💪" value={streaks.workout.current.count} label={streaks.workout.current.count === 1 ? "semana entrenando" : "semanas entrenando"} />
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2 animate-pulse" aria-hidden>
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-[120px] rounded-3xl bg-zinc-900" />
          ))}
        </div>
      )}
    </section>
  );
}
