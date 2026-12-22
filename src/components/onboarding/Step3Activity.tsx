"use client";

type ActivityLevel = "" | "sedentary" | "light" | "moderate" | "active" | "very_active";
type JobType = "" | "office" | "mixed" | "physical";

interface Step3Data {
  activityLevel: ActivityLevel;
  jobType: JobType;
}

interface Step3Props {
  data: Step3Data;
  onChange: (updates: Partial<Step3Data>) => void;
}

export const ACTIVITY_OPTIONS: {
  value: Exclude<ActivityLevel, "">;
  label: string;
  description: string;
  emoji: string;
}[] = [
  {
    value: "sedentary",
    label: "Sedentario",
    description: "Poco o ningún ejercicio",
    emoji: "🛋️",
  },
  {
    value: "light",
    label: "Ligero",
    description: "Ejercicio 1–3 días/semana",
    emoji: "🚶",
  },
  {
    value: "moderate",
    label: "Moderado",
    description: "Ejercicio 3–5 días/semana",
    emoji: "🏃",
  },
  {
    value: "active",
    label: "Activo",
    description: "Ejercicio intenso 6–7 días/semana",
    emoji: "💪",
  },
  {
    value: "very_active",
    label: "Muy activo",
    description: "Entrenamiento intenso diario o doble sesión",
    emoji: "🔥",
  },
];

export const JOB_OPTIONS: {
  value: Exclude<JobType, "">;
  label: string;
  description: string;
  emoji: string;
}[] = [
  {
    value: "office",
    label: "Oficina",
    description: "Sentado la mayor parte del día",
    emoji: "💻",
  },
  {
    value: "mixed",
    label: "Mixto",
    description: "Algo sentado, algo en movimiento",
    emoji: "🔄",
  },
  {
    value: "physical",
    label: "Físico",
    description: "De pie o cargando peso todo el día",
    emoji: "🏗️",
  },
];

function SelectCard({
  selected,
  onClick,
  emoji,
  label,
  description,
}: {
  selected: boolean;
  onClick: () => void;
  emoji: string;
  label: string;
  description: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all w-full ${
        selected
          ? "border-emerald-500 bg-emerald-500/10"
          : "border-zinc-800/60 bg-zinc-900 active:bg-zinc-800"
      }`}
    >
      <span className="text-2xl">{emoji}</span>
      <div className="flex flex-col">
        <span
          className={`text-sm font-semibold ${selected ? "text-emerald-400" : "text-white"}`}
        >
          {label}
        </span>
        <span className="text-xs text-zinc-500">{description}</span>
      </div>
      {selected && (
        <span className="ml-auto text-emerald-500 text-base">✓</span>
      )}
    </button>
  );
}

export default function Step3Activity({ data, onChange }: Step3Props) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">Tu estilo de vida</h2>
        <p className="text-zinc-400 text-sm">
          Cuéntanos cuánto entrenas y en qué trabajas
        </p>
      </div>

      {/* Activity Level */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-zinc-300">¿Cuánto entrenas?</label>
        <p className="text-xs text-zinc-500 -mt-1">
          Solo ejercicio y deporte, sin contar tu trabajo
        </p>
        <div className="flex flex-col gap-2">
          {ACTIVITY_OPTIONS.map((opt) => (
            <SelectCard
              key={opt.value}
              selected={data.activityLevel === opt.value}
              onClick={() => onChange({ activityLevel: opt.value })}
              emoji={opt.emoji}
              label={opt.label}
              description={opt.description}
            />
          ))}
        </div>
      </div>

      {/* Job Type */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-zinc-300">¿Cómo es tu trabajo?</label>
        <div className="flex flex-col gap-2">
          {JOB_OPTIONS.map((opt) => (
            <SelectCard
              key={opt.value}
              selected={data.jobType === opt.value}
              onClick={() => onChange({ jobType: opt.value })}
              emoji={opt.emoji}
              label={opt.label}
              description={opt.description}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
