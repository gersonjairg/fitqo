"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { getMyProfile, type UserProfile } from "@/lib/data/profile";
import { loadWorkoutDates, workoutGoalsOf } from "@/lib/data/streaks";
import { getWorkoutsVersion, subscribeWorkouts } from "@/lib/data/workouts";
import { goalForWeek, pendingGoal } from "@/lib/streaks/goals";
import { formatCount, workoutStreak } from "@/lib/streaks/streaks";
import { localDateString } from "@/lib/utils/date";
import { Emoji } from "@/components/shared/Emoji";
import { SectionHeader } from "@/components/shared/SectionHeader";

type Loaded = { version: number; profile: UserProfile; dates: string[] } | { version: number; error: true };

/**
 * This week's workouts against the weekly goal, and the workout streak. The
 * goal is changed from the profile (from next week), never here mid-week.
 */
export function WeeklyGoalCard() {
  const version = useSyncExternalStore(subscribeWorkouts, getWorkoutsVersion, () => 0);
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  useEffect(() => {
    if (loaded?.version === version) return;
    let cancelled = false;
    Promise.all([getMyProfile(), loadWorkoutDates()])
      .then(([profile, dates]) => {
        if (cancelled) return;
        setLoaded(profile ? { version, profile, dates } : { version, error: true });
      })
      .catch(() => {
        if (!cancelled) setLoaded({ version, error: true });
      });
    return () => {
      cancelled = true;
    };
  }, [version, loaded?.version]);

  const data = loaded && "profile" in loaded ? loaded : null;
  const view = useMemo(() => {
    if (!data) return null;
    const goals = workoutGoalsOf(data.profile);
    const today = localDateString();
    return {
      streak: workoutStreak(data.dates, (week) => goalForWeek(goals, week), today),
      pending: pendingGoal(goals, today),
    };
  }, [data]);

  if (loaded && "error" in loaded) return null; // the calendar below still works
  if (!view) {
    return <div className="h-[168px] rounded-3xl bg-zinc-900/60 animate-pulse" aria-hidden />;
  }

  const { streak, pending } = view;
  const { done, goal, met } = streak.thisWeek;
  const needed = goal - done;

  const status = met
    ? "Meta cumplida: esta semana ya suma a tu racha."
    : streak.lost
      ? "Esta semana ya no alcanzas la meta. El lunes empiezas de nuevo."
      : `Te ${needed === 1 ? "falta 1 entreno" : `faltan ${needed} entrenos`} para cumplir la semana.`;

  return (
    <section className="flex flex-col gap-3" aria-label="Esta semana">
      <SectionHeader
        title="Esta semana"
        action={{ href: "/profile#meta-entrenos", label: "Cambiar meta" }}
        info={
          <>
            Tu meta es entrenar {goal} {goal === 1 ? "día" : "días"} por semana. Cada semana que la cumples suma a tu
            racha; los descansos no la rompen. Si cambias la meta, aplica desde el próximo lunes.
          </>
        }
      />
      <div className="rounded-3xl border border-zinc-800/60 bg-zinc-900/60 p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-2xl font-extrabold text-zinc-100 tabular-nums">
              {done}
              <span className="text-base font-semibold text-zinc-500"> / {goal} entrenos</span>
            </span>
            {pending && (
              <span className="text-xs text-zinc-600">
                Desde el lunes: {pending.goal} {pending.goal === 1 ? "día" : "días"}
              </span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2 rounded-2xl bg-zinc-800/60 px-3 py-2">
            <Emoji emoji="🔥" size={22} className={streak.current.count > 0 ? "" : "grayscale opacity-60"} />
            <span className="flex flex-col leading-tight">
              <span className="text-sm font-bold text-emerald-400 tabular-nums">
                {formatCount(streak.current.count, "week")}
              </span>
              <span className="text-[11px] text-zinc-500">
                {streak.best.count > streak.current.count ? `Mejor: ${formatCount(streak.best.count, "week")}` : "de racha"}
              </span>
            </span>
          </div>
        </div>
        <ol className="flex gap-2" aria-label={`${done} de ${goal} entrenos esta semana`}>
          {Array.from({ length: goal }, (_, i) => (
            <li
              key={i}
              aria-hidden
              className={`flex h-9 flex-1 items-center justify-center rounded-xl text-sm font-bold ${
                i < done ? "bg-emerald-500 text-zinc-950" : "border-2 border-dashed border-zinc-700"
              }`}
            >
              {i < done ? "✓" : ""}
            </li>
          ))}
        </ol>
        <p className="text-xs text-zinc-400">{status}</p>
      </div>
    </section>
  );
}
