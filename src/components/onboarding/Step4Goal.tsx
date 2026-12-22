"use client";

type Goal = "" | "deficit" | "maintenance" | "surplus";
type Intensity = "light" | "moderate";

interface Step4Data {
  goal: Goal;
  deficitLevel: Intensity;
  surplusLevel: Intensity;
}

interface Step4Props {
  data: Step4Data;
  onChange: (updates: Partial<Step4Data>) => void;
}

export const GOAL_OPTIONS: {
  value: Exclude<Goal, "">;
  label: string;
  description: string;
  emoji: string;
}[] = [
  {
    value: "deficit",
    label: "Perder grasa",
    description: "Quemar grasa manteniendo el músculo",
    emoji: "🔥",
  },
  {
    value: "maintenance",
    label: "Mantener",
    description: "Mantener tu peso actual",
    emoji: "⚖️",
  },
  {
    value: "surplus",
    label: "Ganar músculo",
    description: "Ganar masa y fuerza",
    emoji: "💪",
  },
];

function IntensitySelector({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: Intensity;
  onChange: (val: Intensity) => void;
  options: { value: Intensity; label: string; detail: string }[];
}) {
  return (
    <div className="flex flex-col gap-2 mt-2">
      <span className="text-sm font-medium text-zinc-400">{label}</span>
      <div className="grid grid-cols-2 gap-2">
        {options.map((opt) => {
          const selected = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`flex flex-col items-start gap-0.5 rounded-2xl border px-4 py-3 transition-all ${
                selected
                  ? "border-emerald-500 bg-emerald-500/10"
                  : "border-zinc-800/60 bg-zinc-900 active:bg-zinc-800"
              }`}
            >
              <span
                className={`text-sm font-semibold ${selected ? "text-emerald-400" : "text-white"}`}
              >
                {opt.label}
              </span>
              <span className="text-xs text-zinc-500">{opt.detail}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Step4Goal({ data, onChange }: Step4Props) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">¿Cuál es tu objetivo?</h2>
        <p className="text-zinc-400 text-sm">¿Para qué estás entrenando?</p>
      </div>

      {/* Goal cards */}
      <div className="flex flex-col gap-3">
        {GOAL_OPTIONS.map((opt) => {
          const selected = data.goal === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange({ goal: opt.value })}
              className={`flex items-center gap-4 rounded-3xl border px-5 py-4 text-left transition-all ${
                selected
                  ? "border-emerald-500 bg-emerald-500/10"
                  : "border-zinc-800/60 bg-zinc-900 active:bg-zinc-800"
              }`}
            >
              <span className="text-4xl">{opt.emoji}</span>
              <div className="flex flex-col flex-1">
                <span
                  className={`text-base font-bold ${selected ? "text-emerald-400" : "text-white"}`}
                >
                  {opt.label}
                </span>
                <span className="text-xs text-zinc-500">{opt.description}</span>
              </div>
              {selected && (
                <span className="text-emerald-500 text-lg font-bold">✓</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Sub-option: deficit intensity */}
      {data.goal === "deficit" && (
        <IntensitySelector
          label="¿Qué tan agresivo?"
          value={data.deficitLevel}
          onChange={(val) => onChange({ deficitLevel: val })}
          options={[
            { value: "light", label: "Ligero", detail: "−300 kcal/día" },
            { value: "moderate", label: "Moderado", detail: "−500 kcal/día" },
          ]}
        />
      )}

      {/* Sub-option: surplus intensity */}
      {data.goal === "surplus" && (
        <IntensitySelector
          label="¿Qué tan rápido ganar?"
          value={data.surplusLevel}
          onChange={(val) => onChange({ surplusLevel: val })}
          options={[
            { value: "light", label: "Volumen limpio", detail: "+300 kcal/día" },
            { value: "moderate", label: "Volumen rápido", detail: "+500 kcal/día" },
          ]}
        />
      )}
    </div>
  );
}
