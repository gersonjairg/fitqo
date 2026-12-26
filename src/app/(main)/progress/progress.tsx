"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Camera, ChevronRight, Minus, TrendingDown, TrendingUp } from "lucide-react";
import { type BodyRecord, getBodyVersion, listBodyRecords, subscribeBody } from "@/lib/data/body";
import { getMyProfile, saveMyProfile, type UserProfile } from "@/lib/data/profile";
import { profileInputWith } from "@/lib/profile/edit";
import {
  type BodyEntry,
  MEASUREMENTS,
  measurementsFor,
  type MeasurementKey,
  PHOTO_ANGLES,
  type PhotoAngle,
  type Range,
  change,
  dayNumber,
  inRange,
  signed,
  sortByDate,
  weightTrend,
} from "@/lib/body/stats";
import { localDateString } from "@/lib/utils/date";
import { dayLabel } from "@/lib/workouts/calendar";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { chipClass } from "@/components/shared/PickerPanel";
import { Emoji } from "@/components/shared/Emoji";
import { shortDateLabel } from "@/components/shared/DatePicker";
import { Sparkline, WeightChart } from "@/components/progress/WeightChart";
import { BodyPhoto } from "@/components/progress/BodyPhoto";

type Load = { version: number; records: BodyRecord[]; profile: UserProfile | null } | { version: number; error: true };

const card = "rounded-3xl border border-zinc-800/60 bg-zinc-900/60";
const fmt = (n: number) => n.toLocaleString("es-MX", { maximumFractionDigits: 1 });

function ago(date: string, today: string): string {
  const days = dayNumber(today) - dayNumber(date);
  if (days <= 0) return "hoy";
  if (days === 1) return "ayer";
  if (days < 7) return `hace ${days} días`;
  if (days < 14) return "hace 1 semana";
  if (days < 60) return `hace ${Math.floor(days / 7)} semanas`;
  return `el ${shortDateLabel(date)}`;
}

const RANGES: { key: Range; label: string }[] = [
  { key: "1m", label: "1 mes" },
  { key: "3m", label: "3 meses" },
  { key: "all", label: "Todo" },
];

/** Progreso tab: weight trend, measurements, photo comparator and history. */
export default function ProgressScreen() {
  const version = useSyncExternalStore(subscribeBody, getBodyVersion, () => 0);
  const [load, setLoad] = useState<Load | null>(null);
  const today = localDateString();

  useEffect(() => {
    if (load?.version === version) return;
    let cancelled = false;
    Promise.all([listBodyRecords(), getMyProfile()])
      .then(([records, profile]) => !cancelled && setLoad({ version, records, profile }))
      .catch((error) => {
        console.error("Progreso: no se pudo cargar", error);
        if (!cancelled) setLoad({ version, error: true });
      });
    return () => {
      cancelled = true;
    };
  }, [version, load?.version]);

  return (
    <div className="min-h-dvh bg-zinc-950 mx-auto w-full max-w-lg lg:max-w-5xl pb-32 lg:pb-12">
      <div className="pt-14 lg:pt-10 pb-4 px-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-zinc-100 text-xl lg:text-2xl font-bold">Progreso</h1>
          <p className="text-zinc-500 text-sm mt-0.5">Tu cuerpo, semana a semana</p>
        </div>
        <Link
          href="/progress/new"
          className="flex items-center gap-1.5 rounded-2xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 active:scale-[0.97] transition-all"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          Registrar
        </Link>
      </div>
      <div className="px-5">
        {!load ? (
          <div className="flex flex-col gap-5 animate-pulse" aria-hidden>
            <div className="h-72 rounded-3xl bg-zinc-900/60" />
            <div className="h-40 rounded-3xl bg-zinc-900/60" />
          </div>
        ) : "error" in load ? (
          <div className={`${card} p-5 flex flex-col items-start gap-3`}>
            <p className="text-sm text-zinc-400">No pudimos cargar tu progreso.</p>
            <button type="button" onClick={() => window.location.reload()} className="rounded-2xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-zinc-950">
              Reintentar
            </button>
          </div>
        ) : load.records.length === 0 ? (
          <div className={`${card} flex flex-col items-center gap-3 px-6 py-10 text-center`}>
            <Emoji emoji="⚖️" size={52} />
            <p className="text-base font-bold text-white">Registra tu progreso</p>
            <p className="max-w-xs text-sm text-zinc-400">
              Tu peso, tus medidas y fotos, una vez por semana: así verás tu tendencia y tu antes y después.
            </p>
            <Link href="/progress/new" className="mt-1 rounded-2xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-zinc-950">
              Registrar progreso
            </Link>
          </div>
        ) : (
          <Progress
            records={load.records}
            profile={load.profile}
            today={today}
            onProfile={(profile) => setLoad({ ...load, profile })}
          />
        )}
      </div>
    </div>
  );
}

function Progress({
  records,
  profile,
  today,
  onProfile,
}: {
  records: BodyRecord[];
  profile: UserProfile | null;
  today: string;
  onProfile: (p: UserProfile) => void;
}) {
  const entries = records as unknown as BodyEntry[];
  const [range, setRange] = useState<Range>("3m");
  const latest = entries[entries.length - 1];
  const shown = inRange(entries, range, today);
  const total = change(entries, (e) => e.weight);
  const trend = weightTrend(entries, today);
  const hasMeasures = MEASUREMENTS.some(({ key }) => change(entries, (e) => e[key]));

  return (
    <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start">
      <div className="flex flex-col gap-6">
        <section className="flex flex-col gap-3" aria-label="Tu peso">
          <SectionHeader
            title="Tu peso"
            info={
              <>
                La tendencia compara tus registros de las últimas 4 semanas, así un día con más agua o sal no te
                confunde. Pésate a la misma hora, idealmente en ayunas, una vez por semana.
              </>
            }
          />
          <div className={`${card} flex flex-col gap-4 p-4`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-3xl font-extrabold text-zinc-50 tabular-nums">
                  {fmt(latest.weight)} <span className="text-lg font-semibold text-zinc-500">kg</span>
                </p>
                <p className="text-xs text-zinc-500">
                  Último registro {ago(latest.date, today)}
                  {total && total.count > 1 ? ` · ${signed(total.delta)} kg desde el inicio` : ""}
                </p>
              </div>
              <TrendBadge trend={trend} goal={profile?.goal} />
            </div>
            {shown.length > 0 ? (
              <WeightChart points={shown.map((e) => ({ date: e.date, value: e.weight }))} unit="kg" label="Peso" />
            ) : (
              <p className="py-10 text-center text-sm text-zinc-500">Sin registros en este periodo.</p>
            )}
            <div className="flex gap-2" role="group" aria-label="Periodo">
              {RANGES.map((r) => (
                <button key={r.key} type="button" onClick={() => setRange(r.key)} aria-pressed={range === r.key} className={chipClass(range === r.key)}>
                  {r.label}
                </button>
              ))}
            </div>
          </div>
          {profile && <PlanWeight profile={profile} weight={latest.weight} onSaved={onProfile} />}
        </section>

        {hasMeasures && <Measurements entries={entries} sex={profile?.sex} />}
      </div>

      <div className="flex flex-col gap-6">
        <PhotoCompare entries={entries} />
        <History entries={entries} today={today} />
      </div>
    </div>
  );
}

function TrendBadge({ trend, goal }: { trend: ReturnType<typeof weightTrend>; goal?: string | null }) {
  if (!trend) {
    return <span className="max-w-[9rem] text-right text-xs text-zinc-500">La tendencia aparece con 2 semanas de registros</span>;
  }
  const { direction, kgPerWeek } = trend;
  const onTrack =
    (goal === "deficit" && direction === "down") ||
    (goal === "surplus" && direction === "up") ||
    (goal === "maintenance" && direction === "stable");
  const Icon = direction === "down" ? TrendingDown : direction === "up" ? TrendingUp : Minus;
  const label = direction === "down" ? "Bajando" : direction === "up" ? "Subiendo" : "Estable";
  return (
    <span
      className={`flex shrink-0 items-center gap-2 rounded-2xl px-3 py-2 ${onTrack ? "bg-emerald-500/10 text-emerald-300" : "bg-zinc-800/80 text-zinc-200"}`}
    >
      <Icon size={18} aria-hidden />
      <span className="flex flex-col leading-tight">
        <span className="text-sm font-bold">{label}</span>
        <span className="text-[11px] opacity-80 tabular-nums">
          {direction === "stable" ? "sin cambio" : `${signed(kgPerWeek)} kg/sem`}
          {onTrack ? " · vas bien" : ""}
        </span>
      </span>
    </span>
  );
}

/** The plan is computed from the profile's weight: offer to update it when it drifts. */
function PlanWeight({ profile, weight, onSaved }: { profile: UserProfile; weight: number; onSaved: (p: UserProfile) => void }) {
  const [dismissed, setDismissed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  if (dismissed || Math.abs(profile.weight - weight) < 0.5) return null;
  const next = profileInputWith(profile, { weight });

  async function update() {
    setSaving(true);
    setError(false);
    try {
      onSaved(await saveMyProfile(next));
    } catch {
      setError(true);
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-emerald-500/30 bg-emerald-500/5 p-4">
      <p className="text-sm text-zinc-200">
        Tu plan usa <strong>{fmt(profile.weight)} kg</strong>. Con {fmt(weight)} kg, tu meta diaria pasa de{" "}
        {Math.round(profile.targetCalories ?? 0).toLocaleString("es-MX")} a{" "}
        <strong>{next.targetCalories.toLocaleString("es-MX")} kcal</strong>.
      </p>
      {error && (
        <p className="text-sm text-red-400" role="alert">
          No pudimos actualizar tu plan. Inténtalo de nuevo.
        </p>
      )}
      <div className="flex gap-2">
        <button type="button" onClick={() => setDismissed(true)} className="flex-1 rounded-2xl bg-zinc-800 py-2.5 text-sm font-semibold text-zinc-200">
          Ahora no
        </button>
        <button type="button" onClick={update} disabled={saving} className="flex-1 rounded-2xl bg-emerald-500 py-2.5 text-sm font-bold text-zinc-950 disabled:opacity-50">
          {saving ? "Actualizando…" : "Actualizar plan"}
        </button>
      </div>
    </div>
  );
}

function Measurements({ entries, sex }: { entries: BodyEntry[]; sex?: "male" | "female" | null }) {
  const available = measurementsFor(sex).filter(({ key }) => change(entries, (e) => e[key]));
  const [selected, setSelected] = useState<MeasurementKey>(available[0].key);
  const active = available.find((m) => m.key === selected) ?? available[0];
  const points = sortByDate(entries)
    .filter((e) => typeof e[active.key] === "number")
    .map((e) => ({ date: e.date, value: e[active.key] as number }));

  return (
    <section className="flex flex-col gap-3" aria-label="Medidas">
      <SectionHeader title="Medidas" info="Cambio desde tu primera medida. Toca una para ver su gráfica." />
      <div className="grid grid-cols-2 gap-2">
        {available.map(({ key, label }) => {
          const c = change(entries, (e) => e[key])!;
          const values = sortByDate(entries)
            .map((e) => e[key])
            .filter((v): v is number => typeof v === "number");
          return (
            <button
              key={key}
              type="button"
              onClick={() => setSelected(key)}
              aria-pressed={key === active.key}
              className={`${card} flex items-center justify-between gap-2 px-4 py-3 text-left transition-colors ${key === active.key ? "border-emerald-500/50" : "hover:border-zinc-700"}`}
            >
              <span className="min-w-0">
                <span className="block text-[11px] font-medium uppercase tracking-wider text-zinc-500">{label}</span>
                <span className="block text-base font-bold text-zinc-100 tabular-nums">{fmt(c.last)} cm</span>
                {c.count > 1 && <span className="block text-xs text-zinc-400 tabular-nums">{signed(c.delta)} cm</span>}
              </span>
              <Sparkline values={values} />
            </button>
          );
        })}
      </div>
      {points.length > 1 && (
        <div className={`${card} p-4`}>
          <WeightChart points={points} unit="cm" label={active.label} />
        </div>
      )}
    </section>
  );
}

function PhotoCompare({ entries }: { entries: BodyEntry[] }) {
  const angles = PHOTO_ANGLES.filter(({ key }) => entries.some((e) => e[key]));
  const [angle, setAngle] = useState<PhotoAngle | null>(null);
  const current = angles.find((a) => a.key === angle) ?? angles[0];
  const dated = current ? sortByDate(entries).filter((e) => e[current.key]) : [];
  const [picked, setPicked] = useState<{ before?: string; after?: string }>({});
  if (!current) {
    return (
      <section className="flex flex-col gap-3" aria-label="Fotos">
        <SectionHeader title="Fotos" />
        <div className={`${card} flex flex-col items-center gap-2 px-6 py-6 text-center`}>
          <Camera size={28} className="text-zinc-500" aria-hidden />
          <p className="text-sm text-zinc-400">Agrega fotos al registrar tu peso para comparar tu antes y después.</p>
        </div>
      </section>
    );
  }
  if (dated.length < 2) {
    const only = dated[0];
    return (
      <section className="flex flex-col gap-3" aria-label="Fotos">
        <SectionHeader title="Antes y después" />
        <div className={`${card} flex items-center gap-4 p-4`}>
          <BodyPhoto path={only[current.key]!} alt={`${current.label}, ${dayLabel(only.date)}`} className="aspect-[3/4] w-24 shrink-0 rounded-2xl" />
          <p className="text-sm text-zinc-400">
            Tu primera foto ({shortDateLabel(only.date)}). Toma otra en unas semanas, con la misma luz y postura, para
            compararlas aquí.
          </p>
        </div>
      </section>
    );
  }
  const before = dated.find((e) => e.date === picked.before) ?? dated[0];
  const after = dated.find((e) => e.date === picked.after) ?? dated[dated.length - 1];
  const select =
    "w-full appearance-none rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm font-semibold text-zinc-100 outline-none focus:border-emerald-500/60";

  return (
    <section className="flex flex-col gap-3" aria-label="Fotos">
      <SectionHeader title="Antes y después" info="Elige un ángulo y dos fechas. Las fotos solo las ves tú." />
      <div className={`${card} flex flex-col gap-4 p-4`}>
        {angles.length > 1 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Ángulo">
            {angles.map((a) => (
              <button key={a.key} type="button" onClick={() => setAngle(a.key)} aria-pressed={a.key === current.key} className={chipClass(a.key === current.key)}>
                {a.label}
              </button>
            ))}
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          {[
            { side: "before" as const, title: "Antes", entry: before },
            { side: "after" as const, title: "Después", entry: after },
          ].map(({ side, title, entry }) => (
            <div key={side} className="flex flex-col gap-2">
              <BodyPhoto path={entry[current.key]!} alt={`${current.label}, ${dayLabel(entry.date)}`} className="aspect-[3/4] w-full rounded-2xl" />
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">{title}</span>
                <select
                  value={entry.date}
                  onChange={(e) => setPicked((p) => ({ ...p, [side]: e.target.value }))}
                  className={select}
                >
                  {dated.map((d) => (
                    <option key={d.date} value={d.date}>
                      {shortDateLabel(d.date)} · {fmt(d.weight)} kg
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ))}
        </div>
        {before.date !== after.date && (
          <p className="text-center text-sm text-zinc-300">
            {Math.round(dayNumber(after.date) - dayNumber(before.date))} días ·{" "}
            <strong className="tabular-nums">{signed(after.weight - before.weight)} kg</strong>
          </p>
        )}
      </div>
    </section>
  );
}

function History({ entries, today }: { entries: BodyEntry[]; today: string }) {
  const newestFirst = sortByDate(entries).reverse();
  return (
    <section className="flex flex-col gap-3" aria-label="Historial">
      <SectionHeader title="Historial" />
      <div className="flex flex-col gap-2">
        {newestFirst.map((e, i) => {
          const previous = newestFirst[i + 1];
          const photos = PHOTO_ANGLES.filter(({ key }) => e[key]).length;
          const measures = MEASUREMENTS.filter(({ key }) => typeof e[key] === "number").length;
          const detail = [
            previous ? `${signed(e.weight - previous.weight)} kg` : "Primer registro",
            measures ? `${measures} ${measures === 1 ? "medida" : "medidas"}` : null,
          ]
            .filter(Boolean)
            .join(" · ");
          return (
            <Link
              key={e.id}
              href={`/progress/${e.id}`}
              className={`${card} flex items-center gap-3 px-4 py-3 hover:border-zinc-700 active:scale-[0.99] transition-all`}
            >
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-zinc-200">{e.date === today ? "Hoy" : dayLabel(e.date)}</span>
                <span className="block text-xs text-zinc-500 tabular-nums">{detail}</span>
              </span>
              {photos > 0 && (
                <span className="flex items-center gap-1 text-xs text-zinc-500" aria-label={`${photos} fotos`}>
                  <Camera size={14} aria-hidden /> {photos}
                </span>
              )}
              <span className="text-base font-bold text-zinc-100 tabular-nums">{fmt(e.weight)} kg</span>
              <ChevronRight size={16} className="shrink-0 text-zinc-600" aria-hidden />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
