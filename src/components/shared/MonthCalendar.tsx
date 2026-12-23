"use client";

import { type YearMonth, WEEKDAY_INITIALS, dayOfMonth, monthGrid, monthLabel } from "@/lib/workouts/calendar";

export interface DayView {
  /** filled: has data (Gym); selected: the chosen day; plain: nothing special. */
  tone: "filled" | "selected" | "plain";
  disabled?: boolean;
  /** Small count badge (e.g. 2 workouts). */
  badge?: number;
  /** Accessible name. */
  label: string;
  pressed?: boolean;
}

const navButton =
  "h-9 w-9 rounded-full bg-zinc-800/60 flex items-center justify-center text-zinc-300 hover:bg-zinc-800 active:scale-95 transition-all disabled:opacity-30 disabled:pointer-events-none";

/**
 * Month grid with month navigation, Monday first. Shared by the Gym calendar
 * and the DatePicker so both look the same.
 */
export function MonthCalendar({
  month,
  onMonthChange,
  canGoNext,
  today,
  day,
  onSelect,
}: {
  month: YearMonth;
  onMonthChange: (delta: number) => void;
  canGoNext: boolean;
  today: string;
  day: (date: string) => DayView;
  onSelect: (date: string) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => onMonthChange(-1)} className={navButton} aria-label="Mes anterior">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <h2 className="text-base font-bold text-zinc-100" aria-live="polite">
          {monthLabel(month)}
        </h2>
        <button
          type="button"
          onClick={() => onMonthChange(1)}
          disabled={!canGoNext}
          className={navButton}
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
            const view = day(date);
            const isToday = date === today;
            const strong = view.tone !== "plain";
            return (
              <button
                key={date}
                type="button"
                disabled={view.disabled}
                onClick={() => onSelect(date)}
                aria-pressed={view.pressed}
                aria-label={view.label}
                className={[
                  "relative mx-auto flex aspect-square w-full max-w-11 items-center justify-center rounded-full text-sm font-semibold tabular-nums transition-all",
                  view.tone === "selected"
                    ? "bg-emerald-400 text-zinc-950 scale-105"
                    : view.tone === "filled"
                      ? "bg-emerald-500/90 text-zinc-950 hover:bg-emerald-400 active:scale-95"
                      : view.disabled
                        ? "text-zinc-700"
                        : "text-zinc-400 enabled:hover:bg-zinc-800 enabled:active:scale-95",
                  isToday && !strong ? "ring-2 ring-inset ring-emerald-500/60 text-zinc-100" : "",
                  isToday && strong ? "ring-2 ring-offset-2 ring-offset-zinc-900 ring-emerald-400" : "",
                ].join(" ")}
              >
                {dayOfMonth(date)}
                {view.badge && view.badge > 1 ? (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-zinc-950 px-1 text-[9px] font-bold text-emerald-300">
                    {view.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
      </div>
    </div>
  );
}
