"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { getMyProfile, type UserProfile } from "@/lib/data/profile";
import { loadWorkoutDates, workoutGoalsOf } from "@/lib/data/streaks";
import { getWorkoutsVersion, subscribeWorkouts } from "@/lib/data/workouts";
import { ProgressDots } from "@/components/streaks/StreakSummary";
import { goalForWeek, pendingGoal } from "@/lib/streaks/goals";
import { formatCount, workoutStreak } from "@/lib/streaks/streaks";
import { localDateString } from "@/lib/utils/date";
import { Emoji } from "@/components/shared/Emoji";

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
    return <div className="h-[104px] rounded-3xl bg-zinc-900/60 animate-pulse" aria-hidden />;
  }

  const { streak, pending } = view;
  const { done, goal, met } = streak.thisWeek;
  const needed = goal - done;

  return (
    <section className="rounded-3xl border border-zinc-800/60 bg-zinc-900/60 p-4 flex flex-col gap-3" aria-label="Meta semanal">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">Esta semana</span>
          <span className="text-lg font-bold text-zinc-100 tabular-nums">
            {done} de {goal} entrenos {met && <Emoji emoji="✅" size="1em" />}
          </span>
          <ProgressDots done={Math.min(done, goal)} goal={goal} />
        </div>
        <div className="flex flex-col items-end gap-1 text-right">
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">Racha</span>
          <span className="text-lg font-bold text-emerald-400 tabular-nums">
            {formatCount(streak.current.count, "week")} <Emoji emoji="🔥" size="1em" />
          </span>
          {streak.best.count > streak.current.count && (
            <span className="text-[11px] text-zinc-600">Mejor: {formatCount(streak.best.count, "week")}</span>
          )}
        </div>
      </div>

      <p className="text-xs text-zinc-500">
        {met
          ? "Meta cumplida: esta semana ya suma a tu racha."
          : streak.lost
            ? "Esta semana ya no alcanzas la meta. El lunes empiezas una nueva racha."
            : `Te ${needed === 1 ? "falta 1 entreno" : `faltan ${needed} entrenos`} para cumplir la semana. Los descansos no rompen tu racha.`}
      </p>

      <div className="flex items-center justify-between gap-3 border-t border-zinc-800/60 pt-3 text-sm">
        <span className="text-zinc-400">
          Meta: {goal} {goal === 1 ? "día" : "días"} por semana
          {pending && (
            <span className="block text-xs text-zinc-600">
              Desde el lunes: {pending.goal} {pending.goal === 1 ? "día" : "días"}
            </span>
          )}
        </span>
        <Link href="/profile#meta-entrenos" className="shrink-0 font-semibold text-emerald-400 hover:text-emerald-300">
          Cambiar
        </Link>
      </div>
    </section>
  );
}
