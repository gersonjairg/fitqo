"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  type Workout,
  getWorkoutsVersion,
  listWorkoutsBetween,
  subscribeWorkouts,
} from "@/lib/data/workouts";
import { localDateString } from "@/lib/utils/date";
import { WeeklyGoalCard } from "@/components/workouts/WeeklyGoalCard";
import { shortTime } from "@/lib/meals/meal-types";
import {
  WEEKDAY_INITIALS,
  type YearMonth,
  addMonths,
  currentMonth,
  dayLabel,
  dayOfMonth,
  groupByDate,
  monthGrid,
  monthLabel,
  monthRange,
  sameMonth,
} from "@/lib/workouts/calendar";
import {
  INTENSITY_INFO,
  MUSCLE_GROUPS,
  MUSCLE_GROUP_INFO,
  type MuscleGroup,
  formatDuration,
  isIntensity,
  workoutGroups,
  workoutTitle,
} from "@/lib/workouts/workout-types";

type MonthState = { status: "loading" } | { status: "error" } | { status: "ready"; workouts: Workout[] };

const card = "rounded-3xl border border-zinc-800/60 bg-zinc-900/60";

/** Gym tab: monthly calendar, month summary and filterable history. */
export default function WorkoutsPage() {
  const thisMonth = useMemo(() => currentMonth(), []);
  const today = localDateString();
  const [month, setMonth] = useState<YearMonth>(thisMonth);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [filter, setFilter] = useState<MuscleGroup | null>(null);
  // Loaded months by key: going back and forth is instant. The key includes
  // the data version, so a saved, edited or deleted workout forces a reload.
  const version = useSyncExternalStore(subscribeWorkouts, getWorkoutsVersion, () => 0);
  const [months, setMonths] = useState<Record<string, Workout[] | "error">>({});
  const key = `${month.year}-${month.month}@${version}`;
  const loaded = months[key];

  useEffect(() => {
    if (loaded !== undefined) return;
    let cancelled = false;
    const { start, end } = monthRange(month);
    listWorkoutsBetween(start, end)
      .then((workouts) => {
        if (!cancelled) setMonths((m) => ({ ...m, [key]: workouts }));
      })
      .catch(() => {
        if (!cancelled) setMonths((m) => ({ ...m, [key]: "error" }));
      });
    return () => {
      cancelled = true;
    };
  }, [month, key, loaded]);

  const state: MonthState =
    loaded === undefined
      ? { status: "loading" }
      : loaded === "error"
        ? { status: "error" }
        : { status: "ready", workouts: loaded };

  function retry() {
    setMonths((m) => {
      const rest = { ...m };
      delete rest[key];
      return rest;
    });
  }

  function changeMonth(delta: number) {
    setMonth((m) => addMonths(m, delta));
    setSelectedDay(null);
    setFilter(null);
  }

  const workouts = useMemo(() => (Array.isArray(loaded) ? loaded : []), [loaded]);
  const byDate = useMemo(() => groupByDate(workouts), [workouts]);
  const monthGroups = useMemo(
    () => MUSCLE_GROUPS.filter((g) => workouts.some((w) => workoutGroups(w).includes(g))),
    [workouts],
  );
  const totalMinutes = workouts.reduce((acc, w) => acc + (w.duration ?? 0), 0);

  const visibleDays = [...byDate.keys()]
    .filter((date) => !selectedDay || date === selectedDay)
    .sort((a, b) => b.localeCompare(a))
    .map((date) => ({
      date,
      items: byDate.get(date)!.filter((w) => !filter || workoutGroups(w).includes(filter)),
    }))
    .filter((day) => day.items.length > 0);

  return (
    <div className="min-h-dvh bg-zinc-950 mx-auto w-full max-w-lg lg:max-w-5xl pb-32 lg:pb-12">
      <div className="pt-14 lg:pt-10 pb-4 px-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-zinc-100 text-xl lg:text-2xl font-bold">Gym</h1>
          <p className="text-zinc-500 text-sm mt-0.5">Tus entrenos del mes</p>
        </div>
        <Link
          href="/workouts/new"
          className="flex items-center gap-1.5 rounded-2xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 active:scale-[0.97] transition-all"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          Registrar
        </Link>
      </div>

      <div className="px-5 flex flex-col gap-5 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-6">
        <div className="flex flex-col gap-5">
        <WeeklyGoalCard />

        {/* Calendar + month summary */}
        <section className={`${card} p-4 flex flex-col gap-4`} aria-label="Calendario de entrenos">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              className="h-9 w-9 rounded-full bg-zinc-800/60 flex items-center justify-center text-zinc-300 hover:bg-zinc-800 active:scale-95 transition-all"
              aria-label="Mes anterior"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <h2 className="text-base font-bold text-zinc-100">{monthLabel(month)}</h2>
            <button
              type="button"
              onClick={() => changeMonth(1)}
              disabled={sameMonth(month, thisMonth)}
              className="h-9 w-9 rounded-full bg-zinc-800/60 flex items-center justify-center text-zinc-300 hover:bg-zinc-800 active:scale-95 transition-all disabled:opacity-30 disabled:pointer-events-none"
              aria-label="Mes siguiente"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAY_INITIALS.map((d) => (
              <span key={d} className="text-[11px] font-semibold text-zinc-600 pb-1" aria-hidden>
                {d}
              </span>
            ))}
            {monthGrid(month)
              .flat()
              .map((date, i) => {
                if (!date) return <span key={`pad-${i}`} />;
                const count = byDate.get(date)?.length ?? 0;
                const isToday = date === today;
                const selected = date === selectedDay;
                const future = date > today;
                return (
                  <button
                    key={date}
                    type="button"
                    disabled={count === 0}
                    onClick={() => setSelectedDay(selected ? null : date)}
                    aria-pressed={count > 0 ? selected : undefined}
                    aria-label={`${dayLabel(date)}${count > 0 ? `, ${count} ${count === 1 ? "entreno" : "entrenos"}` : ""}`}
                    className={[
                      "relative mx-auto flex aspect-square w-full max-w-11 items-center justify-center rounded-full text-sm font-semibold tabular-nums transition-all",
                      count > 0
                        ? selected
                          ? "bg-emerald-400 text-zinc-950 scale-105"
                          : "bg-emerald-500/90 text-zinc-950 hover:bg-emerald-400 active:scale-95"
                        : future
                          ? "text-zinc-700"
                          : "text-zinc-400",
                      isToday && count === 0 ? "ring-2 ring-inset ring-emerald-500/60 text-zinc-100" : "",
                      isToday && count > 0 ? "ring-2 ring-offset-2 ring-offset-zinc-900 ring-emerald-400" : "",
                    ].join(" ")}
                  >
                    {dayOfMonth(date)}
                    {count > 1 && (
                      <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-zinc-950 px-1 text-[9px] font-bold text-emerald-300">
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
          </div>

          <div className="grid grid-cols-3 gap-2 border-t border-zinc-800/60 pt-4">
            <Stat value={state.status === "ready" ? String(byDate.size) : "–"} label="días activos" />
            <Stat value={state.status === "ready" ? String(workouts.length) : "–"} label="entrenos" />
            <Stat
              value={state.status === "ready" ? formatDuration(totalMinutes) || "0 min" : "–"}
              label="en total"
            />
          </div>
        </section>
        </div>

        {/* History */}
        <section className="flex flex-col gap-4" aria-label="Historial">
          {monthGroups.length > 1 && (
            <div className="flex gap-2 overflow-x-auto scrollbar-none -mx-5 px-5 lg:mx-0 lg:px-0 lg:flex-wrap" role="group" aria-label="Filtrar por grupo muscular">
              <FilterChip active={filter === null} onClick={() => setFilter(null)}>
                Todos
              </FilterChip>
              {monthGroups.map((g) => (
                <FilterChip key={g} active={filter === g} onClick={() => setFilter(filter === g ? null : g)}>
                  {MUSCLE_GROUP_INFO[g].emoji} {MUSCLE_GROUP_INFO[g].label}
                </FilterChip>
              ))}
            </div>
          )}

          {selectedDay && (
            <button
              type="button"
              onClick={() => setSelectedDay(null)}
              className="self-start flex items-center gap-1.5 rounded-full bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-300 hover:bg-zinc-700"
            >
              {dayLabel(selectedDay)}
              <span aria-hidden>✕</span>
              <span className="sr-only">Quitar filtro de día</span>
            </button>
          )}

          {state.status === "loading" ? (
            <div className="flex flex-col gap-2 animate-pulse" aria-hidden>
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-[72px] rounded-3xl bg-zinc-900/60" />
              ))}
            </div>
          ) : state.status === "error" ? (
            <div className={`${card} p-5 flex flex-col items-start gap-3`}>
              <p className="text-sm text-zinc-400">No pudimos cargar tus entrenos.</p>
              <button
                type="button"
                onClick={retry}
                className="rounded-2xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-zinc-950"
              >
                Reintentar
              </button>
            </div>
          ) : visibleDays.length === 0 ? (
            <div className={`${card} p-6 flex flex-col items-center gap-3 text-center`}>
              <span className="text-4xl" aria-hidden>
                🏋️
              </span>
              <p className="text-sm text-zinc-400">
                {sameMonth(month, thisMonth)
                  ? "Aún no registras entrenos este mes."
                  : "No registraste entrenos este mes."}
              </p>
              {sameMonth(month, thisMonth) && (
                <Link href="/workouts/new" className="text-sm font-semibold text-emerald-400 hover:text-emerald-300">
                  Registrar mi primer entreno
                </Link>
              )}
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {visibleDays.map(({ date, items }) => (
                <motion.div
                  key={date}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col gap-2"
                >
                  <h3 className="px-1 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    {date === today ? "Hoy" : dayLabel(date)}
                  </h3>
                  {items.map((w) => (
                    <WorkoutRow key={w.id} workout={w} />
                  ))}
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </section>
      </div>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="text-base font-bold text-zinc-100 tabular-nums">{value}</span>
      <span className="text-[11px] text-zinc-500">{label}</span>
    </div>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={[
        "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-95",
        active ? "bg-emerald-500 text-zinc-950" : "bg-zinc-900 text-zinc-400 border border-zinc-800/60 hover:text-zinc-200",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function WorkoutRow({ workout }: { workout: Workout }) {
  const groups = workoutGroups(workout);
  const meta = [
    formatDuration(workout.duration),
    isIntensity(workout.intensity) ? INTENSITY_INFO[workout.intensity].label : null,
    shortTime(workout.time) || null,
  ].filter(Boolean);

  return (
    <Link
      href={`/workouts/${workout.id}`}
      className={`${card} flex items-center gap-3 px-4 py-3 hover:border-zinc-700 active:scale-[0.99] transition-all`}
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-zinc-800 text-xl" aria-hidden>
        {MUSCLE_GROUP_INFO[groups[0]].emoji}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-zinc-100">{workoutTitle(groups)}</span>
        <span className="block truncate text-xs text-zinc-500">{meta.join(" · ")}</span>
        {workout.notes && <span className="mt-0.5 block truncate text-xs text-zinc-600">{workout.notes}</span>}
      </span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="shrink-0 text-zinc-600" aria-hidden>
        <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  );
}
