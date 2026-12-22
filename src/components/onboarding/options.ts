export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";
export type JobType = "office" | "mixed" | "physical";
export type Goal = "deficit" | "maintenance" | "surplus";

export interface Option<T extends string> {
  value: T;
  label: string;
  description: string;
  emoji: string;
}

export const ACTIVITY_OPTIONS: Option<ActivityLevel>[] = [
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

export const JOB_OPTIONS: Option<JobType>[] = [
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

export const GOAL_OPTIONS: Option<Goal>[] = [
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

export const DEFICIT_LEVEL_OPTIONS: Option<"light" | "moderate">[] = [
  { value: "light", label: "Ligero", description: "-300 kcal/día, ritmo suave y sostenible", emoji: "🐢" },
  { value: "moderate", label: "Moderado", description: "-500 kcal/día, resultados más rápidos", emoji: "🐇" },
];

export const SURPLUS_LEVEL_OPTIONS: Option<"light" | "moderate">[] = [
  { value: "light", label: "Volumen limpio", description: "+300 kcal/día, poca grasa extra", emoji: "🌱" },
  { value: "moderate", label: "Volumen rápido", description: "+500 kcal/día, ganancia más veloz", emoji: "🚀" },
];
