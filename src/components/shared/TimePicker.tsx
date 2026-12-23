"use client";

import { useCallback, useId, useRef, useState } from "react";
import { PickerPanel, chipClass } from "./PickerPanel";
import { Wheel, WheelGroup } from "./Wheel";
import { shortTime } from "@/lib/meals/meal-types";

const HOURS_12 = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);
const WHEEL_HOURS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const WHEEL_MINUTES = Array.from({ length: 60 }, (_, i) => i);
const PERIODS = ["am", "pm"] as const;

const pad = (n: number) => String(n).padStart(2, "0");

/** "HH:MM" (24 h) of a Date: the stored format. */
export function hhmm(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function to24(hour12: number, pm: boolean): number {
  return (hour12 % 12) + (pm ? 12 : 0);
}

function cell(selected: boolean): string {
  return [
    "h-10 rounded-full text-sm font-semibold tabular-nums transition-all disabled:text-zinc-700 disabled:pointer-events-none",
    selected ? "bg-emerald-400 text-zinc-950" : "text-zinc-300 hover:bg-zinc-800 active:scale-95",
  ].join(" ");
}

/**
 * App-styled time picker, 12-hour with am/pm and 5-minute steps: pick the
 * hour, then the minutes. Values are "HH:MM" (24 h); null means "now".
 */
export function TimePicker({
  value,
  onChange,
  max,
  disabled,
}: {
  value: string | null;
  onChange: (time: string | null) => void;
  /** Latest selectable time ("HH:MM"), e.g. now when the date is today. */
  max?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  // Hour picked in this session (24 h), before choosing the minutes.
  const [hour, setHour] = useState<number | null>(null);
  const [pm, setPm] = useState(false);
  // Mobile wheel: 12-hour hour, minute and period.
  const [wheel, setWheel] = useState({ hour12: 12, minute: 0, pm: false });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogId = useId();

  const current = value ?? hhmm(new Date());
  const currentHour = Number(current.slice(0, 2));
  const shownHour = hour ?? currentHour;
  const maxHour = max ? Number(max.slice(0, 2)) : 23;
  const maxMinute = max && shownHour === maxHour ? Number(max.slice(3, 5)) : 59;
  const valueMinute = value !== null && hour === null ? Number(value.slice(3, 5)) : null;
  const wheelTime = `${pad(to24(wheel.hour12, wheel.pm))}:${pad(wheel.minute)}`;
  // Nothing in the future: say so instead of silently saving another time.
  const wheelInFuture = !!max && wheelTime > max;

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  const periodButton = (isPm: boolean) => (
    <button
      type="button"
      onClick={() => {
        setPm(isPm);
        if (hour !== null) setHour(to24(hour % 12, isPm));
      }}
      disabled={isPm && maxHour < 12}
      aria-pressed={pm === isPm}
      className={`flex-1 rounded-full py-2 text-sm font-semibold transition-colors disabled:text-zinc-700 ${
        pm === isPm ? "bg-zinc-700 text-zinc-50" : "text-zinc-400 hover:text-zinc-200"
      }`}
    >
      {isPm ? "pm" : "am"}
    </button>
  );

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          setHour(null);
          setPm(currentHour >= 12);
          setWheel({ hour12: currentHour % 12 || 12, minute: Number(current.slice(3, 5)), pm: currentHour >= 12 });
          setOpen(!open);
        }}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Hora: ${value ? shortTime(value) : "ahora"}`}
        className={chipClass(value !== null)}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2" />
          <path d="M12 7.5V12l3 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="tabular-nums">{value ? shortTime(value) : "Ahora"}</span>
      </button>

      <PickerPanel open={open} onClose={close} id={dialogId} label="Elegir hora">
        {/* Mobile: iOS-style wheels */}
        <div className="flex flex-col gap-4 lg:hidden">
          <div className="flex items-center justify-between">
            <span className="text-base font-bold text-zinc-100">Hora</span>
            <button
              type="button"
              onClick={() => {
                onChange(null);
                close();
              }}
              className="rounded-full bg-zinc-800 px-4 py-2 text-sm font-semibold text-zinc-200"
            >
              Ahora
            </button>
          </div>
          <WheelGroup>
            <Wheel
              label="Hora"
              items={WHEEL_HOURS}
              index={WHEEL_HOURS.indexOf(wheel.hour12)}
              onIndex={(i) => setWheel((w) => ({ ...w, hour12: WHEEL_HOURS[i] }))}
              render={(h) => String(h)}
              isDisabled={(h) => to24(h, wheel.pm) > maxHour}
            />
            <span className="relative flex items-center text-xl font-semibold text-zinc-50" aria-hidden>
              :
            </span>
            <Wheel
              label="Minutos"
              items={WHEEL_MINUTES}
              index={wheel.minute}
              onIndex={(i) => setWheel((w) => ({ ...w, minute: i }))}
              render={(m) => pad(m)}
              isDisabled={(m) => !!max && to24(wheel.hour12, wheel.pm) === maxHour && m > Number(max.slice(3, 5))}
            />
            <Wheel
              label="am o pm"
              items={PERIODS}
              index={wheel.pm ? 1 : 0}
              onIndex={(i) => setWheel((w) => ({ ...w, pm: i === 1 }))}
              render={(p) => p}
              isDisabled={(p) => p === "pm" && maxHour < 12}
            />
          </WheelGroup>
          {wheelInFuture && (
            <p role="alert" className="-mb-1 text-center text-sm text-amber-400">
              Esa hora aún no llega. Si fue ayer, cambia el día.
            </p>
          )}
          <button
            type="button"
            disabled={wheelInFuture}
            onClick={() => {
              onChange(wheelTime);
              close();
            }}
            className="rounded-2xl bg-emerald-500 py-3.5 text-base font-bold text-zinc-950 active:bg-emerald-600 disabled:bg-zinc-800 disabled:text-zinc-500"
          >
            Listo
          </button>
        </div>

        {/* Desktop: hour and minute grids */}
        <div className="hidden flex-col gap-4 lg:flex">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-zinc-100 tabular-nums">
              {hour === null ? shortTime(current) : `${hour % 12 || 12}:·· ${hour < 12 ? "am" : "pm"}`}
            </span>
            <button
              type="button"
              onClick={() => {
                onChange(null);
                close();
              }}
              className="rounded-full bg-zinc-800 px-4 py-2 text-sm font-semibold text-zinc-200 hover:bg-zinc-700"
            >
              Ahora
            </button>
          </div>

          <div className="flex rounded-full bg-zinc-800/60 p-1" role="group" aria-label="am o pm">
            {periodButton(false)}
            {periodButton(true)}
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Hora</span>
            <div className="grid grid-cols-6 gap-1" role="group" aria-label="Hora">
              {HOURS_12.map((h) => {
                const h24 = to24(h, pm);
                return (
                  <button
                    key={h}
                    type="button"
                    disabled={h24 > maxHour}
                    onClick={() => setHour(h24)}
                    aria-pressed={h24 === shownHour}
                    className={cell(h24 === shownHour)}
                  >
                    {h}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Minutos</span>
            <div className="grid grid-cols-6 gap-1" role="group" aria-label="Minutos">
              {MINUTES.map((m) => (
                <button
                  key={m}
                  type="button"
                  disabled={shownHour > maxHour || m > maxMinute}
                  onClick={() => {
                    onChange(`${pad(shownHour)}:${pad(m)}`);
                    close();
                  }}
                  aria-pressed={valueMinute === m}
                  className={cell(valueMinute === m)}
                >
                  :{pad(m)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </PickerPanel>
    </div>
  );
}
