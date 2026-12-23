"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { MealHeader, mealLayout, primaryButton, secondaryButton } from "@/components/meals/MealFoods";
import { WorkoutForm } from "@/components/workouts/WorkoutForm";
import { createWorkout, type Workout } from "@/lib/data/workouts";
import { localDateString } from "@/lib/utils/date";
import { DEFAULT_DURATION, formatDuration, workoutGroups, workoutTitle } from "@/lib/workouts/workout-types";

/** Log a workout, then confirm it with a short animation. */
export default function NewWorkoutPage() {
  const router = useRouter();
  const [saved, setSaved] = useState<Workout | null>(null);

  // Next.js keeps this page's state when the user leaves it: start with a
  // blank form next time instead of the confirmation.
  useEffect(() => {
    if (!saved) return;
    return () => setSaved(null);
  }, [saved]);

  if (saved) return <Saved workout={saved} />;

  return (
    <div className={mealLayout.page}>
      <MealHeader title="Registrar entreno" onBack={() => router.back()} />
      <WorkoutForm
        initial={{
          date: localDateString(),
          groups: [],
          duration: DEFAULT_DURATION,
          intensity: "moderate",
          notes: "",
        }}
        submitLabel="Guardar entreno"
        busyLabel="Guardando…"
        onSubmit={async (input) => setSaved(await createWorkout(input))}
      />
    </div>
  );
}

function Saved({ workout }: { workout: Workout }) {
  const details = [formatDuration(workout.duration), workout.date === localDateString() ? "hoy" : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="min-h-dvh bg-zinc-950 flex flex-col items-center justify-center gap-6 px-6 pb-32 lg:pb-12 text-center">
      <motion.div
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
        className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-500 shadow-2xl shadow-emerald-500/40"
      >
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none" aria-hidden>
          <motion.path
            d="M5 13l4 4L19 7"
            stroke="#09090b"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.25, duration: 0.35, ease: "easeOut" }}
          />
        </svg>
      </motion.div>

      <motion.div
        initial={{ y: 12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.3 }}
        className="flex flex-col gap-1"
      >
        <h1 className="text-2xl font-bold text-zinc-50">¡Entreno registrado!</h1>
        <p className="text-sm text-zinc-400">
          {workoutTitle(workoutGroups(workout))}
          {details && ` · ${details}`}
        </p>
      </motion.div>

      <motion.div
        initial={{ y: 12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.45, duration: 0.3 }}
        className="flex w-full max-w-xs flex-col gap-3"
      >
        <Link href="/dashboard" className={primaryButton}>
          Ir al inicio
        </Link>
        <Link href="/workouts" className={secondaryButton}>
          Ver mis entrenos
        </Link>
      </motion.div>
    </div>
  );
}
