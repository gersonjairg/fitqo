"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { getMyProfile, type UserProfile } from "@/lib/data/profile";
import { loadWorkoutDates, saveWeeklyGoal, weeklyGoalOf } from "@/lib/data/streaks";
import { getWorkoutsVersion, subscribeWorkouts } from "@/lib/data/workouts";
import { ProgressDots } from "@/components/streaks/StreakSummary";
import { formatCount, workoutStreak } from "@/lib/streaks/streaks";
import { localDateString } from "@/lib/utils/date";

type Loaded = { version: number; profile: UserProfile; dates: string[] } | { version: number; error: true };

const stepButton =
  "flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 text-lg font-bold text-zinc-200 hover:bg-zinc-700 active:scale-95 transition-all disabled:opacity-30 disabled:pointer-events-none";

/** This week's workouts against the weekly goal, the workout streak, and the goal itself. */
export function WeeklyGoalCard() {
  const version = useSyncExternalStore(subscribeWorkouts, getWorkoutsVersion, () => 0);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  // Set while the user changes the goal (shown before the save finishes).
  const [goalOverride, setGoalOverride] = useState<number | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [saving, setSaving] = useState(false);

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
  const goal = goalOverride ?? (data ? weeklyGoalOf(data.profile) : 3);
  const streak = useMemo(
    () => (data ? workoutStreak(data.dates, goal, localDateString()) : null),
    [data, goal],
  );

  if (loaded && "error" in loaded) return null; // the calendar below still works
  if (!data || !streak) {
    return <div className="h-[104px] rounded-3xl bg-zinc-900/60 animate-pulse" aria-hidden />;
  }

  async function changeGoal(next: number) {
    if (!data || saving || next < 1 || next > 7) return;
    const previous = goal;
    setGoalOverride(next);
    setSaveFailed(false);
    setSaving(true);
    try {
      const profile = await saveWeeklyGoal(data.profile, next);
      setLoaded({ ...data, profile });
      setGoalOverride(null);
    } catch {
      setGoalOverride(previous);
      setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  }

  const { done, met } = streak.thisWeek;
  const needed = goal - done;

  return (
    <section className="rounded-3xl border border-zinc-800/60 bg-zinc-900/60 p-4 flex flex-col gap-3" aria-label="Meta semanal">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">Esta semana</span>
          <span className="text-lg font-bold text-zinc-100 tabular-nums">
            {done} de {goal} entrenos {met && "✅"}
          </span>
          <ProgressDots done={Math.min(done, goal)} goal={goal} />
        </div>
        <div className="flex flex-col items-end gap-1 text-right">
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">Racha</span>
          <span className="text-lg font-bold text-emerald-400 tabular-nums">
            {formatCount(streak.current.count, "week")} 🔥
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

      <div className="flex items-center justify-between border-t border-zinc-800/60 pt-3">
        <span className="text-sm text-zinc-400">Meta semanal</span>
        <div className="flex items-center gap-3">
          <button type="button" className={stepButton} onClick={() => changeGoal(goal - 1)} disabled={saving || goal <= 1} aria-label="Menos entrenos por semana">
            −
          </button>
          <span className="w-20 text-center text-sm font-semibold text-zinc-100 tabular-nums" aria-live="polite">
            {goal} {goal === 1 ? "entreno" : "entrenos"}
          </span>
          <button type="button" className={stepButton} onClick={() => changeGoal(goal + 1)} disabled={saving || goal >= 7} aria-label="Más entrenos por semana">
            +
          </button>
        </div>
      </div>
      {saveFailed && (
        <p className="text-xs text-red-400" role="alert">
          No pudimos guardar tu meta. Revisa tu conexión e intenta de nuevo.
        </p>
      )}
    </section>
  );
}
