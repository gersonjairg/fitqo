"use client";

import { useEffect, useState } from "react";
import type { UserProfile } from "@/lib/data/profile";
import { saveWorkoutGoal, workoutGoalsOf } from "@/lib/data/streaks";
import { MAX_WEEKLY_GOAL, MIN_WEEKLY_GOAL, goalForWeek, pendingGoal } from "@/lib/streaks/goals";
import { addDays, weekStart } from "@/lib/streaks/streaks";
import { localDateString } from "@/lib/utils/date";

const stepButton =
  "flex h-9 w-9 items-center justify-center rounded-full bg-zinc-800 text-lg font-bold text-zinc-200 hover:bg-zinc-700 active:scale-95 transition-all disabled:opacity-30 disabled:pointer-events-none";

function days(n: number): string {
  return `${n} ${n === 1 ? "día" : "días"}`;
}

/**
 * Weekly workout goal, in the profile. A change applies from next Monday, so
 * lowering it can't complete the current week (the first goal, set in
 * onboarding, applies right away).
 */
export function WorkoutGoalSetting({
  profile,
  onSaved,
}: {
  profile: UserProfile;
  onSaved: (profile: UserProfile) => void;
}) {
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  // Linked from the Gym tab (/profile#meta-entrenos): the page renders after
  // the profile loads, so the browser's own jump to the anchor misses it.
  useEffect(() => {
    if (window.location.hash === "#meta-entrenos") {
      document.getElementById("meta-entrenos")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const goals = workoutGoalsOf(profile);
  const today = localDateString();
  const thisWeek = goalForWeek(goals, weekStart(today));
  const nextWeek = goalForWeek(goals, addDays(weekStart(today), 7));
  const pending = pendingGoal(goals, today);

  async function change(goal: number) {
    if (saving || goal < MIN_WEEKLY_GOAL || goal > MAX_WEEKLY_GOAL) return;
    setSaving(true);
    setFailed(false);
    try {
      onSaved(await saveWorkoutGoal(profile, goal));
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      id="meta-entrenos"
      className="scroll-mt-20 rounded-3xl bg-zinc-900 border border-zinc-800/60 p-5 shadow-sm flex flex-col gap-3"
    >
      <div>
        <h2 className="text-base font-bold text-white">Meta de entrenos</h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          Tu racha de entreno suma cada semana en que la cumples. Los cambios aplican desde el próximo lunes.
        </p>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-sm text-zinc-300">Días por semana</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            className={stepButton}
            onClick={() => change(nextWeek - 1)}
            disabled={saving || nextWeek <= MIN_WEEKLY_GOAL}
            aria-label="Menos días por semana"
          >
            −
          </button>
          <span className="w-16 text-center text-base font-bold text-zinc-100 tabular-nums" aria-live="polite">
            {days(nextWeek)}
          </span>
          <button
            type="button"
            className={stepButton}
            onClick={() => change(nextWeek + 1)}
            disabled={saving || nextWeek >= MAX_WEEKLY_GOAL}
            aria-label="Más días por semana"
          >
            +
          </button>
        </div>
      </div>
      <p className="text-xs text-zinc-500">
        {pending
          ? `Esta semana sigue con ${days(thisWeek)}. Desde el lunes: ${days(pending.goal)}.`
          : `Esta semana: ${days(thisWeek)}.`}
      </p>
      {failed && (
        <p className="text-xs text-red-400" role="alert">
          No pudimos guardar tu meta. Revisa tu conexión e inténtalo de nuevo.
        </p>
      )}
    </section>
  );
}
