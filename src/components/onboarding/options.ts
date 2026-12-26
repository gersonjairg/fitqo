import { Bike, Dumbbell, Flame, Footprints, type LucideIcon, Sofa } from "lucide-react";
import type { Tone } from "@/components/shared/IconTile";

export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";
export type JobType = "office" | "mixed" | "physical";
export type Goal = "deficit" | "maintenance" | "surplus";

export interface Option<T extends string> {
  value: T;
  label: string;
  description: string;
  emoji: string;
  /** Icon in a tinted tile; when set it replaces the emoji. */
  icon?: LucideIcon;
  tone?: Tone;
}

export const ACTIVITY_OPTIONS: Option<ActivityLevel>[] = [
  {
    value: "sedentary",
    label: "Casi nada",
    description: "Poco o ningún ejercicio",
    emoji: "🛋️",
    icon: Sofa,
    tone: "zinc",
  },
  {
    value: "light",
    label: "Ligero",
    description: "Ejercicio 1–3 días/semana",
    emoji: "🚶",
    icon: Footprints,
    tone: "sky",
  },
  {
    value: "moderate",
    label: "Moderado",
    description: "Ejercicio 3–5 días/semana",
    emoji: "🏃",
    icon: Bike,
    tone: "violet",
  },
  {
    value: "active",
    label: "Intenso",
    description: "Ejercicio intenso 6–7 días/semana",
    emoji: "💪",
    icon: Dumbbell,
    tone: "amber",
  },
  {
    value: "very_active",
    label: "Muy intenso",
    description: "Entrenamiento intenso diario o doble sesión",
    emoji: "🔥",
    icon: Flame,
    tone: "rose",
  },
];

export const JOB_OPTIONS: Option<JobType>[] = [
  {
    value: "office",
    label: "Oficina",
    description: "En un escritorio la mayor parte del día",
    emoji: "💻",
  },
  {
    value: "mixed",
    label: "Mixto",
    description: "Parte escritorio, parte en movimiento",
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

/** Weekly workout goal (days). */
export const WORKOUT_GOAL_OPTIONS: Option<"1" | "2" | "3" | "4" | "5" | "6" | "7">[] = [
  { value: "1", label: "1 día", description: "Para empezar", emoji: "🌱" },
  { value: "2", label: "2 días", description: "Ritmo suave", emoji: "🚶" },
  { value: "3", label: "3 días", description: "Lo más común", emoji: "🏃" },
  { value: "4", label: "4 días", description: "Constante", emoji: "💪" },
  { value: "5", label: "5 días", description: "Exigente", emoji: "🔥" },
  { value: "6", label: "6 días", description: "Casi a diario", emoji: "🏆" },
  { value: "7", label: "Todos los días", description: "Sin días de descanso", emoji: "⚡" },
];
