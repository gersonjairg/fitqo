"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { Intensity } from "@/lib/types";
import type { WorkoutInput } from "@/lib/data/workouts";
import { Spinner, primaryButton } from "@/components/meals/MealFoods";
import { localDateString } from "@/lib/utils/date";
import {
  DURATION_MAX,
  DURATION_MIN,
  DURATION_STEP,
  INTENSITIES,
  INTENSITY_INFO,
  MUSCLE_GROUPS,
  MUSCLE_GROUP_INFO,
  type MuscleGroup,
  formatDuration,
} from "@/lib/workouts/workout-types";

const DURATION_PRESETS = [30, 45, 60, 90];
const NOTES_MAX = 500;

const sectionLabel = "text-zinc-500 text-xs font-medium uppercase tracking-wider";
const chip = (active: boolean) =>
  [
    "rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 active:scale-95",
    active ? "bg-emerald-500 text-zinc-950" : "bg-zinc-900 text-zinc-400 border border-zinc-800/60 hover:text-zinc-200",
  ].join(" ");

function yesterday(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return localDateString(d);
}

interface WorkoutFormProps {
  initial: WorkoutInput;
  submitLabel: string;
  busyLabel: string;
  /** Disable the submit button until something changes (editing). */
  requireChanges?: boolean;
  onSubmit: (input: WorkoutInput) => Promise<void>;
  /** Rendered under the submit button (e.g. delete). */
  footer?: React.ReactNode;
  disabled?: boolean;
}

/** Muscle groups, date, duration, intensity and notes of one workout. */
export function WorkoutForm({
  initial,
  submitLabel,
  busyLabel,
  requireChanges = false,
  onSubmit,
  footer,
  disabled = false,
}: WorkoutFormProps) {
  const [groups, setGroups] = useState<MuscleGroup[]>(initial.groups);
  const [date, setDate] = useState(initial.date);
  const [duration, setDuration] = useState(initial.duration);
  const [intensity, setIntensity] = useState<Intensity>(initial.intensity);
  const [notes, setNotes] = useState(initial.notes);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const today = localDateString();
  const yday = yesterday();
  const dirty =
    date !== initial.date ||
    duration !== initial.duration ||
    intensity !== initial.intensity ||
    notes.trim() !== initial.notes.trim() ||
    groups.length !== initial.groups.length ||
    groups.some((g) => !initial.groups.includes(g));
  const valid = groups.length > 0 && date !== "" && date <= today;

  function toggleGroup(group: MuscleGroup) {
    setGroups((current) =>
      current.includes(group) ? current.filter((g) => g !== group) : [...current, group],
    );
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    setError(null);
    try {
      // Keep the display order, whatever order they were tapped in.
      await onSubmit({ date, groups: MUSCLE_GROUPS.filter((g) => groups.includes(g)), duration, intensity, notes });
    } catch {
      setError("No pudimos guardar el entreno. Revisa tu conexión e intenta de nuevo.");
      setBusy(false);
    }
  }

  const locked = busy || disabled;

  return (
    <form onSubmit={handleSubmit} className="flex-1 px-5 flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
      {/* Left (desktop): what was trained */}
      <div className="flex flex-col gap-3">
        <p className={sectionLabel} id="groups-label">
          ¿Qué entrenaste?
        </p>
        <div className="grid grid-cols-3 gap-2" role="group" aria-labelledby="groups-label">
          {MUSCLE_GROUPS.map((group, i) => {
            const active = groups.includes(group);
            const info = MUSCLE_GROUP_INFO[group];
            return (
              <motion.button
                key={group}
                type="button"
                onClick={() => toggleGroup(group)}
                aria-pressed={active}
                disabled={locked}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: i * 0.025, ease: "easeOut" }}
                whileTap={{ scale: 0.95 }}
                className={[
                  "relative flex flex-col items-center justify-center gap-1.5 rounded-3xl border px-2 py-4 transition-colors duration-200",
                  active
                    ? "border-emerald-500 bg-emerald-500/10"
                    : "border-zinc-800/60 bg-zinc-900/60 hover:border-zinc-700",
                ].join(" ")}
              >
                <span className="text-2xl leading-none" aria-hidden>
                  {info.emoji}
                </span>
                <span className={`text-xs font-semibold text-center ${active ? "text-emerald-300" : "text-zinc-300"}`}>
                  {info.label}
                </span>
                {active && (
                  <span className="absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500" aria-hidden>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                      <path d="M5 13l4 4L19 7" stroke="#09090b" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
        <p className="text-xs text-zinc-600">Puedes elegir varios.</p>
      </div>

      {/* Right (desktop): details */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <p className={sectionLabel}>Fecha</p>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={chip(date === today)} onClick={() => setDate(today)} disabled={locked}>
              Hoy
            </button>
            <button type="button" className={chip(date === yday)} onClick={() => setDate(yday)} disabled={locked}>
              Ayer
            </button>
            <input
              type="date"
              value={date}
              max={today}
              onChange={(e) => setDate(e.target.value)}
              disabled={locked}
              aria-label="Otra fecha"
              className={[
                "rounded-full border px-4 py-2 text-sm font-semibold [color-scheme:dark]",
                date !== today && date !== yday
                  ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
                  : "border-zinc-800/60 bg-zinc-900 text-zinc-400",
              ].join(" ")}
            />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <label htmlFor="duration" className={sectionLabel}>
              Duración
            </label>
            <span className="text-lg font-bold text-zinc-100 tabular-nums">{formatDuration(duration)}</span>
          </div>
          <input
            id="duration"
            type="range"
            min={DURATION_MIN}
            max={DURATION_MAX}
            step={DURATION_STEP}
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            disabled={locked}
            className="w-full accent-emerald-500 h-2"
          />
          <div className="flex gap-2">
            {DURATION_PRESETS.map((m) => (
              <button
                key={m}
                type="button"
                className={`flex-1 ${chip(duration === m)} px-2`}
                onClick={() => setDuration(m)}
                disabled={locked}
              >
                {m} min
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <p className={sectionLabel} id="intensity-label">
            Intensidad
          </p>
          <div className="grid grid-cols-4 gap-1 rounded-2xl bg-zinc-900 p-1" role="radiogroup" aria-labelledby="intensity-label">
            {INTENSITIES.map((level) => {
              const active = intensity === level;
              return (
                <button
                  key={level}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setIntensity(level)}
                  disabled={locked}
                  className={[
                    "rounded-xl py-2.5 text-xs font-semibold transition-all duration-200",
                    active ? "bg-emerald-500 text-zinc-950 shadow" : "text-zinc-400 hover:text-zinc-200",
                  ].join(" ")}
                >
                  {INTENSITY_INFO[level].label}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-zinc-500">{INTENSITY_INFO[intensity].hint}</p>
        </div>

        <div className="flex flex-col gap-3">
          <label htmlFor="notes" className={sectionLabel}>
            Notas <span className="normal-case tracking-normal text-zinc-600">(opcional)</span>
          </label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value.slice(0, NOTES_MAX))}
            disabled={locked}
            rows={3}
            placeholder="Press banca 80 kg × 8, sentadilla 100 kg × 5…"
            className="w-full resize-none rounded-2xl border border-zinc-800/60 bg-zinc-900 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        {error && (
          <p className="text-sm text-red-400" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={!valid || locked || (requireChanges && !dirty)}
          className={primaryButton}
        >
          {busy && <Spinner />}
          {busy ? busyLabel : requireChanges && !dirty ? "Sin cambios" : submitLabel}
        </button>
        {groups.length === 0 && !requireChanges && (
          <p className="-mt-3 text-center text-xs text-zinc-600">Elige al menos un grupo muscular.</p>
        )}

        {footer}
      </div>
    </form>
  );
}
