"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import { MealHeader, Spinner, mealLayout, secondaryButton } from "@/components/meals/MealFoods";
import { WorkoutForm } from "@/components/workouts/WorkoutForm";
import { type Workout, deleteWorkout, getWorkout, updateWorkout } from "@/lib/data/workouts";
import { dayLabel } from "@/lib/workouts/calendar";
import { shortTime } from "@/lib/meals/meal-types";
import {
  DEFAULT_DURATION,
  isIntensity,
  workoutGroups,
  workoutTitle,
} from "@/lib/workouts/workout-types";

type LoadState =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "error" }
  | { status: "ready"; workout: Workout };

/** View, edit or delete a saved workout. */
export default function WorkoutDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [load, setLoad] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    getWorkout(id)
      .then((workout) => {
        if (!cancelled) setLoad(workout ? { status: "ready", workout } : { status: "missing" });
      })
      .catch(() => {
        if (!cancelled) setLoad({ status: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const back = () => router.push("/workouts");

  if (load.status === "ready") {
    // Keyed by updatedAt: the form starts over when a newer copy is loaded.
    const { workout } = load;
    return <WorkoutDetail key={`${workout.id}@${workout.updatedAt}`} workout={workout} onDone={back} />;
  }

  return (
    <div className={mealLayout.page}>
      <MealHeader title="Entreno" onBack={back} />
      <div className="px-5">
        {load.status === "loading" ? (
          <div className="grid grid-cols-3 gap-2 animate-pulse lg:max-w-md" aria-hidden>
            {Array.from({ length: 9 }, (_, i) => (
              <div key={i} className="h-[84px] rounded-3xl bg-zinc-900/60" />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-4 rounded-3xl border border-zinc-800/60 bg-zinc-900/60 p-5 lg:max-w-md">
            <p className="text-base font-bold text-zinc-100">
              {load.status === "missing" ? "Este entreno ya no existe" : "No pudimos cargar el entreno"}
            </p>
            <p className="text-sm text-zinc-400">
              {load.status === "missing" ? "Puede que lo hayas eliminado." : "Revisa tu conexión e intenta de nuevo."}
            </p>
            <button type="button" className={secondaryButton} onClick={back}>
              Volver a mis entrenos
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function WorkoutDetail({ workout, onDone }: { workout: Workout; onDone: () => void }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const groups = workoutGroups(workout);
  const time = shortTime(workout.time);

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    try {
      await deleteWorkout(workout.id);
      onDone();
    } catch {
      setError("No pudimos eliminar el entreno. Revisa tu conexión e intenta de nuevo.");
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  return (
    <div className={mealLayout.page}>
      <MealHeader
        title={workoutTitle(groups)}
        subtitle={time ? `${dayLabel(workout.date)} · ${time}` : dayLabel(workout.date)}
        onBack={onDone}
      />
      <WorkoutForm
        initial={{
          date: workout.date,
          groups,
          duration: workout.duration ?? DEFAULT_DURATION,
          intensity: isIntensity(workout.intensity) ? workout.intensity : "moderate",
          notes: workout.notes ?? "",
        }}
        submitLabel="Guardar cambios"
        busyLabel="Guardando…"
        requireChanges
        disabled={deleting}
        onSubmit={async (input) => {
          await updateWorkout(workout.id, input);
          onDone();
        }}
        footer={
          <>
            {error && (
              <p className="text-sm text-red-400" role="alert">
                {error}
              </p>
            )}
            <AnimatePresence mode="wait" initial={false}>
              {confirmDelete ? (
                <motion.div
                  key="confirm"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.15 }}
                  className="flex flex-col gap-3 rounded-3xl border border-red-500/30 bg-red-500/5 p-4"
                >
                  <p className="text-sm text-zinc-300">¿Eliminar este entreno? No se puede deshacer.</p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      disabled={deleting}
                      className={secondaryButton}
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={deleting}
                      className="w-full py-3.5 rounded-2xl bg-red-500 text-white font-semibold text-sm hover:bg-red-400 active:scale-[0.98] transition-all duration-150 disabled:opacity-40 flex items-center justify-center gap-2"
                    >
                      {deleting && <Spinner className="h-4 w-4" />}
                      {deleting ? "Eliminando…" : "Eliminar"}
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.button
                  key="delete"
                  type="button"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  onClick={() => setConfirmDelete(true)}
                  className="w-full rounded-2xl py-3 text-sm font-semibold text-red-400 hover:bg-red-500/10 active:bg-red-500/10 transition-colors"
                >
                  Eliminar entreno
                </motion.button>
              )}
            </AnimatePresence>
          </>
        }
      />
    </div>
  );
}
