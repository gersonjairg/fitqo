"use client";

import { useCallback, useId, useRef, useState } from "react";
import { MonthCalendar } from "./MonthCalendar";
import { PickerPanel, chipClass } from "./PickerPanel";
import { type YearMonth, addMonths, dayLabel, sameMonth } from "@/lib/workouts/calendar";

function monthOf(date: string): YearMonth {
  return { year: Number(date.slice(0, 4)), month: Number(date.slice(5, 7)) - 1 };
}

/** "Mar 15 dic". */
export function shortDateLabel(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const label = new Date(y, m - 1, d)
    .toLocaleDateString("es-MX", { weekday: "short", day: "numeric", month: "short" })
    .replace(/\./g, "")
    .replace(",", "")
    .replace(" de ", " ");
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/**
 * App-styled date picker (replaces the browser's <input type="date">): a chip
 * that opens the shared MonthCalendar.
 */
export function DatePicker({
  value,
  onChange,
  max,
  today,
  label,
  active,
  disabled,
}: {
  value: string;
  onChange: (date: string) => void;
  /** Latest selectable date (YYYY-MM-DD). */
  max?: string;
  today: string;
  /** Chip text. */
  label: string;
  /** Highlight the chip. */
  active: boolean;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState<YearMonth>(() => monthOf(value));
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogId = useId();
  const maxMonth = max ? monthOf(max) : null;

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          if (!open) setMonth(monthOf(value));
          setOpen(!open);
        }}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={chipClass(active)}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden>
          <rect x="3.5" y="5" width="17" height="15.5" rx="3" stroke="currentColor" strokeWidth="2" />
          <path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        {label}
      </button>

      <PickerPanel open={open} onClose={close} id={dialogId} label="Elegir fecha">
        <MonthCalendar
          month={month}
          onMonthChange={(delta) => setMonth((m) => addMonths(m, delta))}
          canGoNext={!maxMonth || !sameMonth(month, maxMonth)}
          today={today}
          day={(date) => ({
            tone: date === value ? "selected" : "plain",
            disabled: max ? date > max : false,
            pressed: date === value,
            label: dayLabel(date),
          })}
          onSelect={(date) => {
            onChange(date);
            close();
          }}
        />
      </PickerPanel>
    </div>
  );
}
