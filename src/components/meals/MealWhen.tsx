"use client";

import { DatePicker, shortDateLabel } from "@/components/shared/DatePicker";
import { TimePicker, hhmm } from "@/components/shared/TimePicker";
import { addDays } from "@/lib/streaks/streaks";
import { localDateString } from "@/lib/utils/date";

/** When a meal was eaten: date (today by default) and time (null = now). */
export interface MealWhenValue {
  date: string;
  time: string | null;
}

/**
 * Date and time chips for a meal, so a breakfast logged at noon can still say
 * 8:00. Nothing in the future.
 */
export function MealWhen({
  value,
  onChange,
  disabled,
}: {
  value: MealWhenValue;
  onChange: (value: MealWhenValue) => void;
  disabled?: boolean;
}) {
  const today = localDateString();
  const yesterday = addDays(today, -1);
  const label = value.date === today ? "Hoy" : value.date === yesterday ? "Ayer" : shortDateLabel(value.date);

  return (
    <div className="flex flex-col gap-2 px-1">
      <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Cuándo</span>
      <div className="flex flex-wrap items-center gap-2">
        <DatePicker
          value={value.date}
          onChange={(date) => {
            // A time later than now isn't valid for today: fall back to now.
            const time = date === today && value.time && value.time > hhmm(new Date()) ? null : value.time;
            onChange({ date, time });
          }}
          max={today}
          today={today}
          label={label}
          active={value.date !== today}
          disabled={disabled}
        />
        <TimePicker
          value={value.time}
          onChange={(time) => onChange({ ...value, time })}
          max={value.date === today ? hhmm(new Date()) : undefined}
          disabled={disabled}
        />
      </div>
    </div>
  );
}
