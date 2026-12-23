"use client";

import { MealWhen, type MealWhenValue } from "@/components/meals/MealWhen";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import type { DetectedFood, MealType } from "@/lib/types";
import {
  MealFoods,
  MealHeader,
  Spinner,
  mealLayout,
  primaryButton,
  secondaryButton,
} from "@/components/meals/MealFoods";
import { MealTypeSelector } from "@/components/meals/MealTypeSelector";
import { type SavedMeal, deleteMeal, getMeal, updateMeal } from "@/lib/data/meals";
import { foodsChanged } from "@/lib/meals/foods";
import { mealTypeInfo, shortTime } from "@/lib/meals/meal-types";
import { setMealDraft } from "@/lib/meals/draft";

const MEAL_TYPES: readonly MealType[] = ["breakfast", "lunch", "dinner", "snack"];

/** "2026-12-22" + "13:41:01" → "Martes, 22 de diciembre · 13:41" */
function describeWhen(date: string, time: string | null | undefined): string {
  const [y, m, d] = date.split("-").map(Number);
  const label = new Date(y, m - 1, d).toLocaleDateString("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const when = label.charAt(0).toUpperCase() + label.slice(1);
  const hour = shortTime(time);
  return hour ? `${when} · ${hour}` : when;
}

type LoadState = { status: "loading" } | { status: "missing" } | { status: "error" } | { status: "ready"; saved: SavedMeal };

/** View, correct or delete a meal that was already saved. */
export default function MealDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [load, setLoad] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    getMeal(id)
      .then((saved) => {
        if (!cancelled) setLoad(saved ? { status: "ready", saved } : { status: "missing" });
      })
      .catch(() => {
        if (!cancelled) setLoad({ status: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const back = () => router.push("/dashboard");

  if (load.status === "ready") {
    return <MealDetailForm key={load.saved.meal.id} saved={load.saved} onDone={back} />;
  }

  return (
    <div className={mealLayout.page}>
      <MealHeader title="Comida" onBack={back} />
      <div className="px-5">
        {load.status === "loading" ? (
          <div className="flex flex-col gap-4 animate-pulse lg:grid lg:grid-cols-2 lg:gap-8" aria-hidden>
            <div className="aspect-[16/10] lg:aspect-[4/3] rounded-3xl bg-zinc-900/60" />
            <div className="flex flex-col gap-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-[68px] rounded-2xl bg-zinc-900/60" />
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4 rounded-3xl border border-zinc-800/60 bg-zinc-900/60 p-5 lg:max-w-md">
            <p className="text-base font-bold text-zinc-100">
              {load.status === "missing" ? "Esta comida ya no existe" : "No pudimos cargar la comida"}
            </p>
            <p className="text-sm text-zinc-400">
              {load.status === "missing"
                ? "Puede que la hayas eliminado."
                : "Revisa tu conexión e intenta de nuevo."}
            </p>
            <button type="button" className={secondaryButton} onClick={back}>
              Volver al inicio
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function MealDetailForm({ saved, onDone }: { saved: SavedMeal; onDone: () => void }) {
  const router = useRouter();
  const { meal, photoUrl } = saved;
  const initialType: MealType = MEAL_TYPES.includes(meal.mealType as MealType)
    ? (meal.mealType as MealType)
    : "lunch";

  const [mealType, setMealType] = useState<MealType>(initialType);
  const initialWhen = { date: meal.date, time: meal.time ? meal.time.slice(0, 5) : null };
  const [when, setWhen] = useState<MealWhenValue>(initialWhen);
  const whenChanged = when.date !== initialWhen.date || when.time !== initialWhen.time;
  const [foods, setFoods] = useState<DetectedFood[]>(saved.foods);
  const [busy, setBusy] = useState<"saving" | "deleting" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty = mealType !== initialType || whenChanged || foodsChanged(saved.foods, foods);
  const fromPhoto = Boolean(meal.photoKey);

  async function handleSave() {
    setBusy("saving");
    setError(null);
    try {
      await updateMeal(saved, { mealType, foods, when: whenChanged ? when : undefined });
      onDone();
    } catch {
      setError("No pudimos guardar los cambios. Revisa tu conexión e intenta de nuevo.");
      setBusy(null);
    }
  }

  async function handleDelete() {
    setBusy("deleting");
    setError(null);
    try {
      await deleteMeal(meal);
      onDone();
    } catch {
      setError("No pudimos eliminar la comida. Revisa tu conexión e intenta de nuevo.");
      setBusy(null);
      setConfirmDelete(false);
    }
  }

  return (
    <div className={mealLayout.page}>
      <MealHeader
        title={mealTypeInfo(mealType).label}
        subtitle={describeWhen(meal.date, meal.time)}
        onBack={onDone}
      />

      <div className={mealLayout.grid}>
        <div className={mealLayout.column}>
          {fromPhoto && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="relative overflow-hidden rounded-3xl border border-zinc-800/60 bg-zinc-900 aspect-[16/10] lg:aspect-[4/3]"
            >
              {photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- short-lived signed S3 URL
                <img src={photoUrl} alt="Foto de tu comida" className="h-full w-full object-cover" />
              ) : (
                <p className="absolute inset-0 flex items-center justify-center text-sm text-zinc-500">
                  No pudimos cargar la foto
                </p>
              )}
            </motion.div>
          )}
          <MealTypeSelector selected={mealType} onChange={setMealType} />
          <MealWhen value={when} onChange={setWhen} disabled={busy !== null} />
        </div>

        <div className={mealLayout.column}>
          <MealFoods
            foods={foods}
            onChange={setFoods}
            hint={
              fromPhoto
                ? meal.wasCorrected
                  ? "Ajustaste la estimación de la IA. Toca un alimento para corregirlo otra vez."
                  : "Estimación con IA. Toca un alimento para ajustar la porción."
                : undefined
            }
          />

          {error && (
            <p className="text-sm text-red-400" role="alert">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleSave}
            disabled={!dirty || foods.length === 0 || busy !== null}
            className={primaryButton}
          >
            {busy === "saving" && <Spinner />}
            {busy === "saving" ? "Guardando…" : dirty ? "Guardar cambios" : "Sin cambios"}
          </button>

          {/* Log the same foods again today (e.g. the usual breakfast), as a new meal. */}
          <button
            type="button"
            onClick={() => {
              setMealDraft({ mealType, foods });
              router.push("/meals/result");
            }}
            disabled={foods.length === 0 || busy !== null}
            className={secondaryButton}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 12a8 8 0 0 1 13.66-5.66L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.66 5.66L4 15.5M4 20v-4.5h4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Registrar de nuevo hoy
          </button>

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
                <p className="text-sm text-zinc-300">
                  ¿Eliminar esta comida{fromPhoto ? " y su foto" : ""}? No se puede deshacer.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    disabled={busy !== null}
                    className={secondaryButton}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={busy !== null}
                    className="w-full py-3.5 rounded-2xl bg-red-500 text-white font-semibold text-sm hover:bg-red-400 active:scale-[0.98] transition-all duration-150 disabled:opacity-40 flex items-center justify-center gap-2"
                  >
                    {busy === "deleting" && <Spinner className="h-4 w-4" />}
                    {busy === "deleting" ? "Eliminando…" : "Eliminar"}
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
                disabled={busy !== null}
                className="w-full rounded-2xl py-3 text-sm font-semibold text-red-400 hover:bg-red-500/10 active:bg-red-500/10 transition-colors"
              >
                Eliminar comida
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
