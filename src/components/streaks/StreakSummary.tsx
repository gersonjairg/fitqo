"use client";

import { type Streaks, type WeeklyStreak, formatCount } from "@/lib/streaks/streaks";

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

function Row({
  icon,
  label,
  value,
  best,
  status,
  done,
}: {
  icon: string;
  label: string;
  value: string;
  best: string | null;
  status: React.ReactNode;
  /** Today / this week already counts. */
  done: boolean;
}) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-zinc-800/60 last:border-0">
      <span
        className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-xl ${done ? "bg-emerald-500/15" : "bg-zinc-800/80"}`}
        aria-hidden
      >
        {icon}
        {done && (
          <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 ring-2 ring-zinc-900">
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none">
              <path d="M5 13l4 4L19 7" stroke="#09090b" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-zinc-200">{label}</span>
        <span className="flex items-center gap-2 text-xs text-zinc-500">{status}</span>
      </span>
      <span className="flex shrink-0 flex-col items-end">
        <span className="text-base font-bold text-emerald-400 tabular-nums">{value}</span>
        {best && <span className="text-[11px] text-zinc-600">Mejor: {best}</span>}
      </span>
    </div>
  );
}

function weekStatus(streak: WeeklyStreak, unit: string) {
  const { done, goal, met } = streak.thisWeek;
  return (
    <>
      <ProgressDots done={Math.min(done, goal)} goal={goal} />
      <span>{met ? "Semana cumplida" : `${done}/${goal} ${unit} esta semana`}</span>
    </>
  );
}

/** Best run, shown only when it's longer than the current one. */
function bestLabel(best: number, current: number, unit: "day" | "week"): string | null {
  return best > current ? formatCount(best, unit) : null;
}

export function StreakSummary({ streaks }: { streaks: Streaks | null }) {
  if (!streaks) {
    return (
      <div className="flex flex-col gap-2 animate-pulse" aria-hidden>
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-14 rounded-2xl bg-zinc-800/50" />
        ))}
      </div>
    );
  }

  const { nutrition, workout, combined } = streaks;
  const nutritionStatus =
    nutrition.today === "done" ? (
      "Hoy cumplido"
    ) : nutrition.today === "over" ? (
      "Hoy te pasaste de calorías"
    ) : (
      <span>
        Hoy faltan{" "}
        {[
          nutrition.remaining.calories > 0 ? `${nutrition.remaining.calories.toLocaleString("es-MX")} kcal` : null,
          nutrition.remaining.protein > 0 ? `${nutrition.remaining.protein} g de proteína` : null,
        ]
          .filter(Boolean)
          .join(" y ")}
      </span>
    );

  return (
    <div className="flex flex-col">
      <Row
        icon="🥗"
        label="Nutrición"
        value={formatCount(nutrition.current.count, "day")}
        best={bestLabel(nutrition.best.count, nutrition.current.count, "day")}
        status={nutritionStatus}
        done={nutrition.today === "done"}
      />
      <Row
        icon="🏋️"
        label="Entreno"
        value={formatCount(workout.current.count, "week")}
        best={bestLabel(workout.best.count, workout.current.count, "week")}
        status={weekStatus(workout, "entrenos")}
        done={workout.thisWeek.met}
      />
      <Row
        icon="⭐"
        label="Semanas perfectas"
        value={formatCount(combined.current.count, "week")}
        best={bestLabel(combined.best.count, combined.current.count, "week")}
        status={
          combined.thisWeek.met ? (
            "Semana perfecta"
          ) : (
            <>
              <ProgressDots done={Math.min(combined.thisWeek.done, combined.thisWeek.goal)} goal={combined.thisWeek.goal} />
              <span>
                {combined.thisWeek.done}/{combined.thisWeek.goal} días de nutrición
                {workout.thisWeek.met ? "" : " + entrenos"}
              </span>
            </>
          )
        }
        done={combined.thisWeek.met}
      />
    </div>
  );
}
