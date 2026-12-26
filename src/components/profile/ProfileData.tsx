"use client";

import { useState } from "react";
import { saveMyProfile, type UserProfile } from "@/lib/data/profile";
import { type ProfileChanges, profileInputWith } from "@/lib/profile/edit";
import { RANGES, isInRange } from "@/lib/utils/number-input";
import {
  ACTIVITY_OPTIONS,
  DEFICIT_LEVEL_OPTIONS,
  GOAL_OPTIONS,
  JOB_OPTIONS,
  SURPLUS_LEVEL_OPTIONS,
  type Option,
} from "@/components/onboarding/options";
import ChoiceStep from "@/components/onboarding/ChoiceStep";
import NumberField from "@/components/onboarding/NumberField";
import SexStep from "@/components/onboarding/SexStep";
import { PickerPanel } from "@/components/shared/PickerPanel";
import { Emoji } from "@/components/shared/Emoji";

type Field = "weight" | "height" | "age" | "sex" | "activityLevel" | "jobType" | "goal";

const SEX_INFO = {
  male: { label: "Masculino", emoji: "♂️" },
  female: { label: "Femenino", emoji: "♀️" },
} as const;

function optionOf<T extends string>(options: Option<T>[], value: string | null | undefined) {
  return options.find((o) => o.value === value);
}

function goalDetail(p: Pick<UserProfile, "goal" | "deficitLevel" | "surplusLevel">): string {
  if (p.goal === "deficit") return p.deficitLevel === "moderate" ? "Moderado, −500 kcal" : "Ligero, −300 kcal";
  if (p.goal === "surplus") return p.surplusLevel === "moderate" ? "Rápido, +500 kcal" : "Limpio, +300 kcal";
  return "Sin cambio de calorías";
}

const formatKcal = (n: number) => Math.round(n).toLocaleString("es-MX");

/** Sheet to edit one field; the daily plan is recalculated and previewed before saving. */
function EditSheet({
  field,
  profile,
  onClose,
  onSaved,
}: {
  field: Field;
  profile: UserProfile;
  onClose: () => void;
  onSaved: (profile: UserProfile) => void;
}) {
  const [draft, setDraft] = useState<ProfileChanges>({});
  const [number, setNumber] = useState<number | "">(
    field === "weight" ? profile.weight : field === "height" ? profile.height : field === "age" ? profile.age : "",
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const numeric = field === "weight" || field === "height" || field === "age";
  const range = numeric ? RANGES[field] : null;
  const changes: ProfileChanges = numeric ? (number === "" ? {} : { [field]: number }) : draft;
  const numberValid = !numeric || (number !== "" && range !== null && isInRange(number, range));
  const preview = profileInputWith(profile, changes);
  const changed = Object.entries(changes).some(
    ([key, value]) => value !== profile[key as keyof UserProfile],
  );

  async function save() {
    if (saving || !changed || !numberValid) return;
    setSaving(true);
    setError(null);
    try {
      onSaved(await saveMyProfile(preview));
      onClose();
    } catch {
      setError("No pudimos guardar el cambio. Revisa tu conexión e inténtalo de nuevo.");
      setSaving(false);
    }
  }

  const current = { ...profile, ...draft };

  return (
    <PickerPanel open centered onClose={onClose} id={`edit-${field}`} label="Editar dato">
      <div className="flex flex-col gap-4">
        {field === "weight" && (
          <NumberField variant="compact" autoFocus label="Peso" unit="kg" value={number} onChange={setNumber} range={RANGES.weight} decimal step={0.5} hint="Ingresa un peso entre 30 y 300 kg" onEnter={save} />
        )}
        {field === "height" && (
          <NumberField variant="compact" autoFocus label="Altura" unit="cm" value={number} onChange={setNumber} range={RANGES.height} hint="Ingresa una estatura entre 100 y 250 cm" onEnter={save} />
        )}
        {field === "age" && (
          <NumberField variant="compact" autoFocus label="Edad" unit="años" value={number} onChange={setNumber} range={RANGES.age} hint="Ingresa una edad entre 14 y 100" onEnter={save} />
        )}
        {field === "sex" && (
          <>
            <h3 className="text-base font-bold text-white">Perfil metabólico</h3>
            <SexStep value={current.sex ?? ""} onSelect={(sex) => setDraft({ sex })} />
          </>
        )}
        {field === "activityLevel" && (
          <>
            <h3 className="text-base font-bold text-white">¿Cuánto entrenas?</h3>
            <ChoiceStep options={ACTIVITY_OPTIONS} value={current.activityLevel ?? ""} onSelect={(activityLevel) => setDraft({ activityLevel })} />
          </>
        )}
        {field === "jobType" && (
          <>
            <h3 className="text-base font-bold text-white">¿Cómo es tu trabajo?</h3>
            <ChoiceStep options={JOB_OPTIONS} value={current.jobType ?? ""} onSelect={(jobType) => setDraft({ jobType })} />
          </>
        )}
        {field === "goal" && (
          <>
            <h3 className="text-base font-bold text-white">Tu objetivo</h3>
            <ChoiceStep options={GOAL_OPTIONS} value={current.goal ?? ""} onSelect={(goal) => setDraft((d) => ({ ...d, goal }))} />
            {current.goal === "deficit" && (
              <>
                <p className="text-sm font-semibold text-zinc-300">¿A qué ritmo?</p>
                <ChoiceStep options={DEFICIT_LEVEL_OPTIONS} value={current.deficitLevel ?? "light"} onSelect={(deficitLevel) => setDraft((d) => ({ ...d, deficitLevel }))} />
              </>
            )}
            {current.goal === "surplus" && (
              <>
                <p className="text-sm font-semibold text-zinc-300">¿A qué ritmo?</p>
                <ChoiceStep options={SURPLUS_LEVEL_OPTIONS} value={current.surplusLevel ?? "light"} onSelect={(surplusLevel) => setDraft((d) => ({ ...d, surplusLevel }))} />
              </>
            )}
          </>
        )}

        {changed && numberValid && (
          <p className="rounded-2xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300" role="status">
            Tu meta diaria pasa de {formatKcal(profile.targetCalories ?? 0)} a{" "}
            <strong>{formatKcal(preview.targetCalories)} kcal</strong>.
          </p>
        )}
        {error && (
          <p className="text-sm text-red-400" role="alert">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className="flex-1 rounded-2xl bg-zinc-800 py-3.5 text-sm font-semibold text-zinc-200">
            Cancelar
          </button>
          <button
            type="button"
            onClick={save}
            disabled={!changed || !numberValid || saving}
            className="flex-1 rounded-2xl bg-emerald-500 py-3.5 text-sm font-bold text-zinc-950 disabled:opacity-40"
          >
            {saving ? "Guardando…" : "Guardar"}
          </button>
        </div>
      </div>
    </PickerPanel>
  );
}

function Tile({
  emoji,
  label,
  value,
  detail,
  wide = false,
  onClick,
}: {
  emoji: string;
  label: string;
  value: string;
  detail?: string;
  wide?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-3xl border border-zinc-800/60 bg-zinc-900 px-4 py-3.5 text-left transition-colors hover:border-zinc-700 active:scale-[0.98] ${wide ? "col-span-2" : ""}`}
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-zinc-800/80" aria-hidden>
        <Emoji emoji={emoji} size={26} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-medium uppercase tracking-wider text-zinc-500">{label}</span>
        <span className="block truncate text-base font-bold text-white">{value}</span>
        {detail && <span className="block truncate text-xs text-zinc-500">{detail}</span>}
      </span>
    </button>
  );
}

/** "Tus datos": tappable tiles; each opens a sheet to change just that value. */
export function ProfileData({ profile, onSaved }: { profile: UserProfile; onSaved: (p: UserProfile) => void }) {
  const [editing, setEditing] = useState<Field | null>(null);
  const sex = SEX_INFO[profile.sex ?? "male"];
  const activity = optionOf(ACTIVITY_OPTIONS, profile.activityLevel);
  const job = optionOf(JOB_OPTIONS, profile.jobType);
  const goal = optionOf(GOAL_OPTIONS, profile.goal);

  const tiles: { field: Field; emoji: string; label: string; value: string; detail?: string; wide?: boolean }[] = [
    { field: "weight", emoji: "⚖️", label: "Peso", value: `${profile.weight} kg` },
    { field: "height", emoji: "📏", label: "Altura", value: `${profile.height} cm` },
    { field: "age", emoji: "🎂", label: "Edad", value: `${profile.age} años` },
    { field: "sex", emoji: sex.emoji, label: "Perfil", value: sex.label },
    { field: "activityLevel", emoji: activity?.emoji ?? "👟", label: "Actividad", value: activity?.label ?? "—" },
    { field: "jobType", emoji: job?.emoji ?? "💻", label: "Trabajo", value: job?.label ?? "—" },
    { field: "goal", emoji: "🎯", label: "Objetivo", value: goal?.label ?? "—", detail: goalDetail(profile), wide: true },
  ];

  return (
    <section aria-label="Tus datos" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between px-1">
        <h2 className="text-base font-bold text-white">Tus datos</h2>
        <span className="text-xs text-zinc-500">Toca uno para cambiarlo</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {tiles.map((t) => (
          <div key={t.field} className={`relative ${t.wide ? "col-span-2" : ""}`}>
            <Tile {...t} onClick={() => setEditing(t.field)} />
            {editing === t.field && (
              <EditSheet field={t.field} profile={profile} onClose={() => setEditing(null)} onSaved={onSaved} />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
