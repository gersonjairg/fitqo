import type { Intensity } from "@/lib/types";
import { localDateString } from "@/lib/utils/date";
import { type MuscleGroup, primaryType } from "@/lib/workouts/workout-types";
import { getDataClient, getOwnerId, listAll } from "./profile";
import type { Workout } from "./today";

export type { Workout };

// Bumped on every create/update/delete. Screens that cache workouts read it
// with useSyncExternalStore: Next.js keeps a visited page's state when the
// user navigates back, so a plain fetch-once cache would show stale data.
let version = 0;
const listeners = new Set<() => void>();

function changed() {
  version += 1;
  listeners.forEach((listener) => listener());
}

export function subscribeWorkouts(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getWorkoutsVersion(): number {
  return version;
}

/** What the workout form edits. */
export interface WorkoutInput {
  date: string;
  groups: MuscleGroup[];
  duration: number;
  intensity: Intensity;
  notes: string;
}

/** Current local time as HH:MM:SS (AWSTime). */
function localTimeString(date: Date): string {
  return [date.getHours(), date.getMinutes(), date.getSeconds()]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}

function toRecord({ date, groups, duration, intensity, notes }: WorkoutInput) {
  return {
    date,
    type: primaryType(groups),
    muscleGroups: groups,
    duration,
    intensity,
    notes: notes.trim() || null,
  };
}

export async function createWorkout(input: WorkoutInput): Promise<Workout> {
  const now = new Date();
  // A past day gets no time: we don't know when it happened.
  const time = input.date === localDateString(now) ? localTimeString(now) : undefined;
  const { data, errors } = await getDataClient().models.Workout.create({ ...toRecord(input), time });
  if (errors?.length) throw new Error(errors[0].message);
  if (!data) throw new Error("Workout not created");
  changed();
  return data;
}

export async function updateWorkout(id: string, input: WorkoutInput): Promise<void> {
  const { errors } = await getDataClient().models.Workout.update({ id, ...toRecord(input) });
  if (errors?.length) throw new Error(errors[0].message);
  changed();
}

export async function deleteWorkout(id: string): Promise<void> {
  const { errors } = await getDataClient().models.Workout.delete({ id });
  if (errors?.length) throw new Error(errors[0].message);
  changed();
}

/** One workout by id; null when it does not exist (or is not the user's). */
export async function getWorkout(id: string): Promise<Workout | null> {
  const { data, errors } = await getDataClient().models.Workout.get({ id });
  if (errors?.length) throw new Error(errors[0].message);
  return data ?? null;
}

/** Workouts between two local dates (YYYY-MM-DD), both included. */
export async function listWorkoutsBetween(start: string, end: string): Promise<Workout[]> {
  const models = getDataClient().models;
  const owner = await getOwnerId();
  return listAll((nextToken) =>
    models.Workout.listWorkoutsByOwnerAndDate({ owner, date: { between: [start, end] } }, { nextToken }),
  );
}
