"use client";

import Link from "next/link";
import { type NutritionStreak, type Streaks, type WeekDay, formatCount } from "@/lib/streaks/streaks";
import { WEEKDAY_INITIALS } from "@/lib/workouts/calendar";
import { Emoji } from "@/components/shared/Emoji";

/** Filled/empty dots for this week's progress ("●●○"). */
export function ProgressDots({ done, goal }: { done: number; goal: number }) {
  return (
    <span className="flex gap-1" aria-hidden>
      {Array.from({ length: goal }, (_, i) => (
        <span
          key={i}
          className={`h-1.5 w-1.5 rounded-full ${i < done ? "bg-emerald-400" : "bg-zinc-700"}`}
        />
      ))}
    </span>
  );
}

const DAY_STATE_LABEL: Record<WeekDay["state"], string> = {
  done: "en meta",
  frozen: "salvado con un protector",
  missed: "sin cumplir",
  today: "hoy, en curso",
  future: "por venir",
};

/** Monday–Sunday strip: which days of this week were on target. */
function WeekStrip({ week }: { week: WeekDay[] }) {
  return (
    <ol className="grid grid-cols-7 gap-1.5" aria-label="Esta semana">
      {week.map((day, i) => (
        <li key={day.date} className="flex flex-col items-center gap-1" aria-label={`${WEEKDAY_INITIALS[i]}: ${DAY_STATE_LABEL[day.state]}`}>
          <span className={`text-[10px] font-semibold ${day.state === "today" ? "text-zinc-200" : "text-zinc-600"}`}>
            {WEEKDAY_INITIALS[i]}
          </span>
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs ${
              day.state === "done"
                ? "bg-orange-500 text-white"
                : day.state === "frozen"
                  ? "bg-sky-500/20 text-sky-300"
                  : day.state === "today"
                    ? "border-2 border-dashed border-orange-500/60"
                    : day.state === "missed"
                      ? "bg-zinc-800"
                      : "bg-zinc-900 border border-zinc-800"
            }`}
            aria-hidden
          >
            {day.state === "done" ? "✓" : day.state === "frozen" ? <Emoji emoji="🧊" size={16} /> : ""}
          </span>
        </li>
      ))}
    </ol>
  );
}

function todayText(nutrition: NutritionStreak): string {
  if (nutrition.today === "done") return "Hoy estás en meta: tu racha suma un día más.";
  if (nutrition.today === "over") {
    // Neutral, no shame: the day just doesn't count.
    return nutrition.current.count > 0 && nutrition.freezes > 0
      ? "Hoy pasaste tu rango de calorías. Un protector cuidará tu racha."
      : "Hoy pasaste tu rango de calorías, así que no suma. Mañana sigues.";
  }
  const missing = [
    nutrition.remaining.calories > 0 ? `${nutrition.remaining.calories.toLocaleString("es-MX")} kcal` : null,
    nutrition.remaining.protein > 0 ? `${nutrition.remaining.protein} g de proteína` : null,
  ].filter(Boolean);
  return missing.length > 0 ? `Para cumplir hoy te faltan ${missing.join(" y ")}.` : "Registra lo que comes hoy.";
}

/** How the streaks work: shown behind the ⓘ of the "Tu racha" section. */
export function StreakRules() {
  return (
    <>
      Un día cuenta con tus calorías a ±10% de la meta y al menos el 90% de tu proteína. Cada 7 días seguidos ganas un
      protector <Emoji emoji="🧊" size="1.15em" /> (máx. 2), que salva un día sin cumplir. Tu racha de entreno suma cada
      semana en que cumples tu meta de días; los descansos no la rompen.
    </>
  );
}

export function StreakSummary({ streaks }: { streaks: Streaks | null }) {
  if (!streaks) {
    return (
      <div className="flex flex-col gap-3 animate-pulse" aria-hidden>
        <div className="h-36 rounded-2xl bg-zinc-800/50" />
        <div className="h-14 rounded-2xl bg-zinc-800/50" />
      </div>
    );
  }

  const { nutrition, workout } = streaks;
  const done = nutrition.today === "done";
  const best = nutrition.best.count > nutrition.current.count ? nutrition.best.count : null;

  return (
    <div className="flex flex-col">
      {/* Nutrition: the main streak */}
      <div className="flex flex-col gap-4 pb-4">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${done ? "bg-orange-500/15" : "bg-zinc-800/80 grayscale"}`}
            aria-hidden
          >
            <Emoji emoji="🔥" size={34} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-2xl font-extrabold text-zinc-100 tabular-nums">
              {formatCount(nutrition.current.count, "day")}
            </span>
            <span className="block text-xs text-zinc-500">
              en meta de nutrición{best ? ` · Mejor: ${formatCount(best, "day")}` : ""}
            </span>
          </span>
          <span
            className="flex shrink-0 items-center gap-1 rounded-full bg-sky-500/10 px-2.5 py-1 text-xs font-semibold text-sky-300 tabular-nums"
            title="Protectores: salvan un día sin cumplir. Ganas 1 cada 7 días seguidos (máx. 2)."
          >
            <Emoji emoji="🧊" size={14} /> {nutrition.freezes}
            <span className="sr-only">{nutrition.freezes === 1 ? "protector" : "protectores"}</span>
          </span>
        </div>
        <WeekStrip week={nutrition.week} />
        <p className="text-xs text-zinc-400">{todayText(nutrition)}</p>
      </div>

      {/* Workouts: secondary, by weeks */}
      <Link
        href="/workouts"
        className="flex items-center gap-3 border-t border-zinc-800/60 py-3 hover:opacity-90"
      >
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${workout.thisWeek.met ? "bg-emerald-500/15" : "bg-zinc-800/80"}`}
          aria-hidden
        >
          <Emoji emoji="💪" size={28} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-zinc-200">Entreno</span>
          <span className="flex items-center gap-2 text-xs text-zinc-500">
            <ProgressDots done={Math.min(workout.thisWeek.done, workout.thisWeek.goal)} goal={workout.thisWeek.goal} />
            {workout.thisWeek.met
              ? "Semana cumplida"
              : `${workout.thisWeek.done}/${workout.thisWeek.goal} esta semana`}
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end">
          <span className="text-base font-bold text-emerald-400 tabular-nums">
            {formatCount(workout.current.count, "week")}
          </span>
          {workout.best.count > workout.current.count && (
            <span className="text-[11px] text-zinc-600">Mejor: {formatCount(workout.best.count, "week")}</span>
          )}
        </span>
      </Link>
    </div>
  );
}
