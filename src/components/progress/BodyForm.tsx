"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ImagePlus, X } from "lucide-react";
import { type BodyRecord, type PhotoChanges, saveBodyRecord } from "@/lib/data/body";
import { MEASUREMENTS, type MeasurementKey, type MetabolicSex, PHOTO_ANGLES, type PhotoAngle, measurementsFor } from "@/lib/body/stats";
import { RANGES, isInRange, parseNumberText, sanitizeNumberText } from "@/lib/utils/number-input";
import { localDateString } from "@/lib/utils/date";
import NumberField from "@/components/onboarding/NumberField";
import { DatePicker, shortDateLabel } from "@/components/shared/DatePicker";
import { chipClass } from "@/components/shared/PickerPanel";
import { BodyPhoto } from "./BodyPhoto";

const MEASURE_RANGE = { min: 10, max: 300 };

function yesterday(today: string): string {
  const [y, m, d] = today.split("-").map(Number);
  return localDateString(new Date(y, m - 1, d - 1));
}

/** One optional measurement, in cm (plain input: seven steppers would be a wall). */
function MeasureInput({
  label,
  hint,
  text,
  onChange,
}: {
  label: string;
  hint: string;
  text: string;
  onChange: (text: string) => void;
}) {
  const value = parseNumberText(text);
  const invalid = value !== "" && !isInRange(value, MEASURE_RANGE);
  return (
    <label className="grid grid-cols-[minmax(0,1fr)_7.5rem] items-center gap-3">
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-zinc-200">{label}</span>
        <span className="block text-xs text-zinc-500">{hint}</span>
      </span>
      <span className={`flex items-center rounded-2xl border bg-zinc-950/60 px-3 ${invalid ? "border-red-500/60" : "border-zinc-800 focus-within:border-emerald-500/60"}`}>
        <input
          inputMode="decimal"
          value={text}
          onChange={(e) => onChange(sanitizeNumberText(e.target.value, true))}
          placeholder="—"
          className="w-full bg-transparent py-2.5 text-base font-semibold text-zinc-100 outline-none placeholder:text-zinc-600"
          aria-invalid={invalid}
        />
        <span className="text-xs text-zinc-500">cm</span>
      </span>
    </label>
  );
}

/** A photo slot: the saved photo, the new one (preview) or an empty "add" tile. */
function PhotoSlot({
  label,
  saved,
  pending,
  onPick,
  onRemove,
}: {
  label: string;
  saved: string | null | undefined;
  pending: Blob | null | undefined;
  onPick: (file: File) => void;
  onRemove: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const preview = useMemo(() => (pending ? URL.createObjectURL(pending) : null), [pending]);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);
  const shown = pending === null ? null : preview ?? saved ?? null;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950/60">
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="flex size-full items-center justify-center text-zinc-500 hover:text-zinc-300"
          aria-label={shown ? `Cambiar foto: ${label}` : `Agregar foto: ${label}`}
        >
          {preview && pending ? (
            // eslint-disable-next-line @next/next/no-img-element -- local preview (object URL)
            <img src={preview} alt="" className="size-full object-cover" />
          ) : shown ? (
            <BodyPhoto path={shown} alt="" className="size-full" />
          ) : (
            <ImagePlus size={24} aria-hidden />
          )}
        </button>
        {shown && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Quitar foto: ${label}`}
            className="absolute right-1.5 top-1.5 flex size-7 items-center justify-center rounded-full bg-zinc-950/80 text-zinc-200"
          >
            <X size={14} aria-hidden />
          </button>
        )}
      </div>
      <span className="text-center text-xs text-zinc-400">{label}</span>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file?.type.startsWith("image/")) onPick(file);
        }}
      />
    </div>
  );
}

const sectionLabel = "text-xs font-semibold uppercase tracking-wider text-zinc-500";

/** Log or edit a weigh-in: date, weight, optional measurements, photos and notes. */
export function BodyForm({
  initial,
  lastWeight,
  sex,
  onSaved,
  footer,
}: {
  initial?: BodyRecord | null;
  /** Metabolic profile: which measurements to ask for, and their names. */
  sex?: MetabolicSex | null;
  /** Prefills a new entry: people weigh within a kilo or two of last time. */
  lastWeight?: number;
  onSaved: (record: BodyRecord) => void;
  footer?: React.ReactNode;
}) {
  const today = localDateString();
  const yday = yesterday(today);
  const [date, setDate] = useState(initial?.date ?? today);
  const [weight, setWeight] = useState<number | "">(initial?.weight ?? lastWeight ?? "");
  const [measures, setMeasures] = useState<Record<MeasurementKey, string>>(() =>
    Object.fromEntries(MEASUREMENTS.map(({ key }) => [key, initial?.[key] != null ? String(initial[key]) : ""])) as Record<MeasurementKey, string>,
  );
  const [showMeasures, setShowMeasures] = useState(() => MEASUREMENTS.some(({ key }) => initial?.[key] != null));
  const [photos, setPhotos] = useState<PhotoChanges>({});
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const weightOk = isInRange(weight, RANGES.weight);
  const measureValues = Object.fromEntries(
    MEASUREMENTS.map(({ key }) => [key, parseNumberText(measures[key])]),
  ) as Record<MeasurementKey, number | "">;
  const measuresOk = MEASUREMENTS.every(({ key }) => measureValues[key] === "" || isInRange(measureValues[key], MEASURE_RANGE));
  const valid = weightOk && measuresOk;

  async function save() {
    if (!valid || saving) return;
    setSaving(true);
    setError(null);
    try {
      const record = await saveBodyRecord(
        {
          date,
          weight: weight as number,
          measurements: Object.fromEntries(
            MEASUREMENTS.map(({ key }) => [key, measureValues[key] === "" ? null : measureValues[key]]),
          ),
          notes,
        },
        photos,
        initial,
      );
      onSaved(record);
    } catch (e) {
      setError(
        e instanceof Error && e.message === "DATE_TAKEN"
          ? "Ya tienes un registro ese día. Edita ese registro o elige otra fecha."
          : "No pudimos guardar. Revisa tu conexión e inténtalo de nuevo.",
      );
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-3">
        <p className={sectionLabel}>Fecha</p>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={chipClass(date === today)} onClick={() => setDate(today)}>
            Hoy
          </button>
          <button type="button" className={chipClass(date === yday)} onClick={() => setDate(yday)}>
            Ayer
          </button>
          <DatePicker
            value={date}
            onChange={setDate}
            max={today}
            today={today}
            label={date !== today && date !== yday ? shortDateLabel(date) : "Otra fecha"}
            active={date !== today && date !== yday}
          />
        </div>
      </div>

      <NumberField
        label="Peso"
        unit="kg"
        value={weight}
        onChange={setWeight}
        range={RANGES.weight}
        decimal
        step={0.1}
        hint="Ingresa un peso entre 30 y 300 kg"
        onEnter={save}
      />

      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => setShowMeasures((s) => !s)}
          aria-expanded={showMeasures}
          className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-left"
        >
          <span>
            <span className="block text-sm font-semibold text-zinc-100">Medidas</span>
            <span className="block text-xs text-zinc-500">Opcional · con una cinta métrica, en cm</span>
          </span>
          <ChevronDown size={18} className={`text-zinc-500 transition-transform ${showMeasures ? "rotate-180" : ""}`} aria-hidden />
        </button>
        {showMeasures && (
          <div className="flex flex-col gap-3 rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-4">
            {measurementsFor(sex).map(({ key, label, hint }) => (
              <MeasureInput key={key} label={label} hint={hint} text={measures[key]} onChange={(text) => setMeasures((m) => ({ ...m, [key]: text }))} />
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <div>
          <p className={sectionLabel}>Fotos de progreso</p>
          <p className="mt-1 text-xs text-zinc-500">Opcional. Solo tú las ves y no se envían a la IA.</p>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {PHOTO_ANGLES.map(({ key, label }) => (
            <PhotoSlot
              key={key}
              label={label}
              saved={initial?.[key as PhotoAngle]}
              pending={photos[key]}
              onPick={(file) => setPhotos((p) => ({ ...p, [key]: file }))}
              onRemove={() =>
                setPhotos((p) => {
                  // A new photo not saved yet: just drop it. A saved one: mark for removal.
                  const next = { ...p };
                  if (p[key] && !initial?.[key]) delete next[key];
                  else next[key] = null;
                  return next;
                })
              }
            />
          ))}
        </div>
      </div>

      <label className="flex flex-col gap-2">
        <span className={sectionLabel}>Notas</span>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value.slice(0, 300))}
          rows={2}
          placeholder="Opcional: cómo te sientes, si fue en ayunas…"
          className="resize-none rounded-2xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-sm text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-emerald-500/60"
        />
      </label>

      {error && (
        <p className="text-sm text-red-400" role="alert">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={save}
        disabled={!valid || saving}
        className="rounded-2xl bg-emerald-500 py-4 text-base font-bold text-zinc-950 transition-all hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-40"
      >
        {saving ? "Guardando…" : initial ? "Guardar cambios" : "Guardar registro"}
      </button>
      {footer}
    </div>
  );
}
