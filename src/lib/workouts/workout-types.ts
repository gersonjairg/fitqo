import type { Intensity, WorkoutType } from "@/lib/types";

/**
 * Muscle groups the user can pick (several per workout). All but "core" are
 * also values of the Workout.type enum; "core" lives only in muscleGroups.
 */
export type MuscleGroup = WorkoutType | "core";

export const MUSCLE_GROUPS: readonly MuscleGroup[] = [
  "chest",
  "back",
  "legs",
  "shoulders",
  "arms",
  "core",
  "cardio",
  "full_body",
  "other",
];

export const MUSCLE_GROUP_INFO: Record<MuscleGroup, { label: string; emoji: string }> = {
  chest: { label: "Pecho", emoji: "🫁" },
  back: { label: "Espalda", emoji: "🎒" },
  legs: { label: "Piernas", emoji: "🦵" },
  shoulders: { label: "Hombros", emoji: "🙌" },
  arms: { label: "Brazos", emoji: "🥊" },
  core: { label: "Abdomen", emoji: "🎯" },
  cardio: { label: "Cardio", emoji: "❤️‍🔥" },
  full_body: { label: "Cuerpo completo", emoji: "🌟" },
  other: { label: "Otro", emoji: "⚡" },
};

const WORKOUT_TYPES: readonly WorkoutType[] = [
  "chest",
  "back",
  "legs",
  "shoulders",
  "arms",
  "cardio",
  "full_body",
  "other",
];

export function isMuscleGroup(value: unknown): value is MuscleGroup {
  return typeof value === "string" && (MUSCLE_GROUPS as readonly string[]).includes(value);
}

/**
 * The Workout.type stored for a selection: the group itself when there is one,
 * "full_body" when it was picked, otherwise the first group in display order.
 */
export function primaryType(groups: readonly MuscleGroup[]): WorkoutType {
  if (groups.includes("full_body")) return "full_body";
  const first = MUSCLE_GROUPS.find((g) => groups.includes(g));
  if (!first) return "other";
  return (WORKOUT_TYPES as readonly string[]).includes(first) ? (first as WorkoutType) : "other";
}

/** The groups of a saved workout; old records may only have `type`. */
export function workoutGroups(workout: {
  type?: string | null;
  muscleGroups?: (string | null)[] | null;
}): MuscleGroup[] {
  const groups = (workout.muscleGroups ?? []).filter(isMuscleGroup);
  if (groups.length > 0) return MUSCLE_GROUPS.filter((g) => groups.includes(g));
  return isMuscleGroup(workout.type) ? [workout.type] : ["other"];
}

/** "Pecho y Brazos", "Pecho, Espalda y Brazos". */
export function workoutTitle(groups: readonly MuscleGroup[]): string {
  const labels = groups.map((g) => MUSCLE_GROUP_INFO[g].label);
  if (labels.length === 0) return "Entreno";
  if (labels.length === 1) return labels[0];
  return `${labels.slice(0, -1).join(", ")} y ${labels[labels.length - 1]}`;
}

export const INTENSITIES: readonly Intensity[] = ["light", "moderate", "hard", "extreme"];

export const INTENSITY_INFO: Record<Intensity, { label: string; hint: string }> = {
  light: { label: "Suave", hint: "Podrías hablar sin esfuerzo" },
  moderate: { label: "Moderado", hint: "Exigente pero cómodo" },
  hard: { label: "Duro", hint: "Cerca del límite en varias series" },
  extreme: { label: "Extremo", hint: "Todo lo que tenías" },
};

export function isIntensity(value: unknown): value is Intensity {
  return typeof value === "string" && (INTENSITIES as readonly string[]).includes(value);
}

/** 45 → "45 min", 90 → "1 h 30 min", 120 → "2 h". */
export function formatDuration(minutes: number | null | undefined): string {
  if (!minutes || minutes <= 0) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export const DURATION_MIN = 5;
export const DURATION_MAX = 240;
export const DURATION_STEP = 5;
export const DEFAULT_DURATION = 60;
