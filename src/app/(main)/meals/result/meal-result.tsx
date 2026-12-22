"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import type { DetectedFood, MealType } from "@/lib/types";
import { FoodItem } from "@/components/meals/FoodItem";
import { FoodEditor } from "@/components/meals/FoodEditor";
import { MealTypeSelector } from "@/components/meals/MealTypeSelector";
import { clearMealDraft, getMealDraft } from "@/lib/meals/draft";
import { sumFoods } from "@/lib/meals/foods";
import {
  AnalysisRateLimitedError,
  type MealAnalysisResult,
  analyzeMealPhoto,
  saveMeal,
} from "@/lib/data/meals";

type Phase = "analyzing" | "ready" | "notFood" | "busy" | "error";

/** Which food the editor sheet is showing: an index, "new", or closed. */
type EditorTarget = number | "new" | null;

function Spinner({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block h-5 w-5 rounded-full border-2 border-current border-t-transparent animate-spin ${className}`}
      aria-hidden
    />
  );
}

function MessageCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-zinc-800/60 bg-zinc-900/60 p-5">
      <div className="flex flex-col gap-1">
        <p className="text-base font-bold text-zinc-100">{title}</p>
        <p className="text-sm leading-relaxed text-zinc-400">{description}</p>
      </div>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}

const primaryButton =
  "w-full py-4 rounded-2xl bg-emerald-500 text-zinc-950 font-bold text-base active:bg-emerald-400 active:scale-[0.98] transition-all duration-150 shadow-lg shadow-emerald-500/20 disabled:opacity-40 disabled:shadow-none flex items-center justify-center gap-2";
const secondaryButton =
  "w-full py-3.5 rounded-2xl bg-zinc-800 border border-zinc-700 text-zinc-200 font-semibold text-sm active:bg-zinc-700 active:scale-[0.98] transition-all duration-150";

export default function MealResultPage() {
  const router = useRouter();
  // Rendered only on the client (behind AuthGuard), so reading the in-memory draft is safe.
  const [draft] = useState(getMealDraft);
  const photo = draft?.photo;

  const [mealType, setMealType] = useState<MealType>(draft?.mealType ?? "lunch");
  const [phase, setPhase] = useState<Phase>(photo ? "analyzing" : "ready");
  const [aiFoods, setAiFoods] = useState<DetectedFood[]>([]);
  const [foods, setFoods] = useState<DetectedFood[]>([]);
  // Manual entry starts with the "add food" sheet open.
  const [editor, setEditor] = useState<EditorTarget>(photo ? null : "new");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const started = useRef(false);

  // Only stable state setters inside, so it never changes and the effect runs once.
  const applyAnalysis = useCallback((promise: Promise<MealAnalysisResult>) => {
    promise
      .then((result) => {
        if (!result.isFood) {
          setPhase("notFood");
          return;
        }
        setAiFoods(result.foods);
        setFoods(result.foods);
        setPhase("ready");
      })
      .catch((error) => setPhase(error instanceof AnalysisRateLimitedError ? "busy" : "error"));
  }, []);

  function retryAnalysis() {
    if (!photo) return;
    setPhase("analyzing");
    applyAnalysis(analyzeMealPhoto(photo));
  }

  useEffect(() => {
    if (!draft) {
      router.replace("/meals");
      return;
    }
    // Guard against React Strict Mode's double effect: one Gemini call per photo.
    if (started.current || !draft.photo) return;
    started.current = true;
    applyAnalysis(analyzeMealPhoto(draft.photo));
  }, [draft, router, applyAnalysis]);

  if (!draft) return null;

  const totals = sumFoods(foods);
  const fromAi = aiFoods.length > 0;

  function leave(to: "/meals" | "/dashboard") {
    clearMealDraft();
    router.replace(to);
  }

  function addManually() {
    setPhase("ready");
    setEditor("new");
  }

  function saveFood(food: DetectedFood) {
    setFoods((list) =>
      editor === "new" || editor === null
        ? [...list, food]
        : list.map((f, i) => (i === editor ? food : f)),
    );
    setEditor(null);
  }

  function deleteFood() {
    if (typeof editor !== "number") return;
    setFoods((list) => list.filter((_, i) => i !== editor));
    setEditor(null);
  }

  async function handleSave() {
    setSaving(true);
    setSaveError(null);
    try {
      await saveMeal({ mealType, photo, aiFoods, foods });
      leave("/dashboard");
    } catch {
      setSaveError("No pudimos guardar la comida. Revisa tu conexión e intenta de nuevo.");
      setSaving(false);
    }
  }

  return (
    <div className="min-h-dvh bg-zinc-950 flex flex-col pb-32">
      {/* Header */}
      <div className="pt-14 pb-4 px-5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => leave("/meals")}
          className="w-9 h-9 rounded-full bg-zinc-900 flex items-center justify-center active:scale-95 transition-transform duration-150"
          aria-label="Volver"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M15 18L9 12L15 6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-zinc-300"
            />
          </svg>
        </button>
        <div>
          <h1 className="text-zinc-100 text-xl font-bold">
            {photo ? "Análisis de comida" : "Registrar sin foto"}
          </h1>
          <p className="text-zinc-500 text-sm">
            {photo ? "Revisa y confirma los alimentos" : "Agrega lo que comiste"}
          </p>
        </div>
      </div>

      <div className="flex-1 px-5 flex flex-col gap-4">
        {/* Photo */}
        {photo && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="relative overflow-hidden rounded-3xl border border-zinc-800/60 bg-zinc-900"
            style={{ aspectRatio: "16/10" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- local object URL */}
            <img src={photo.previewUrl} alt="Foto de tu comida" className="h-full w-full object-cover" />
            {phase === "analyzing" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-zinc-950/60 backdrop-blur-[2px]">
                <Spinner className="h-8 w-8 text-emerald-400" />
                <p className="text-sm font-semibold text-zinc-100">Analizando tu plato con IA…</p>
              </div>
            )}
          </motion.div>
        )}

        {/* Meal type */}
        <MealTypeSelector selected={mealType} onChange={setMealType} />

        {phase === "analyzing" && (
          <div className="flex flex-col gap-2 animate-pulse" aria-hidden>
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-[68px] rounded-2xl bg-zinc-900/60" />
            ))}
          </div>
        )}

        {phase === "notFood" && (
          <MessageCard
            title="No encontramos comida en la foto"
            description="Prueba con otra foto donde se vea bien el plato, o agrega los alimentos tú mismo."
          >
            <button type="button" className={primaryButton} onClick={() => leave("/meals")}>
              Tomar otra foto
            </button>
            <button type="button" className={secondaryButton} onClick={addManually}>
              Agregar manualmente
            </button>
          </MessageCard>
        )}

        {phase === "busy" && (
          <MessageCard
            title="La IA está saturada en este momento"
            description="Recibimos muchas fotos a la vez. Intenta de nuevo en unos minutos o agrega los alimentos tú mismo."
          >
            <button type="button" className={primaryButton} onClick={retryAnalysis}>
              Reintentar
            </button>
            <button type="button" className={secondaryButton} onClick={addManually}>
              Agregar manualmente
            </button>
          </MessageCard>
        )}

        {phase === "error" && (
          <MessageCard
            title="No pudimos analizar la foto"
            description="Puede ser un problema de conexión. Intenta de nuevo o agrega los alimentos tú mismo."
          >
            <button type="button" className={primaryButton} onClick={retryAnalysis}>
              Reintentar
            </button>
            <button type="button" className={secondaryButton} onClick={addManually}>
              Agregar manualmente
            </button>
          </MessageCard>
        )}

        {phase === "ready" && (
          <>
            {/* Foods */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="flex flex-col gap-2"
            >
              <p className="text-zinc-400 text-xs font-semibold uppercase tracking-wider px-1">
                {fromAi ? "Alimentos detectados" : "Alimentos"}
              </p>

              {foods.length === 0 && (
                <p className="px-1 py-2 text-sm text-zinc-500">Aún no agregas alimentos.</p>
              )}

              {foods.map((food, index) => (
                <FoodItem key={`${food.name}-${index}`} food={food} onEdit={() => setEditor(index)} />
              ))}

              <button
                type="button"
                onClick={() => setEditor("new")}
                className="w-full mt-1 py-3 rounded-2xl border border-dashed border-zinc-700 text-zinc-400 text-sm font-medium active:scale-[0.98] transition-transform duration-150 flex items-center justify-center gap-2"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                Agregar alimento
              </button>

              {fromAi && (
                <p className="px-1 pt-1 text-xs leading-relaxed text-zinc-500">
                  Es una estimación con IA. Toca un alimento para ajustar la porción.
                </p>
              )}
            </motion.div>

            {/* Summary */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.08, ease: "easeOut" }}
              className="rounded-3xl bg-zinc-900/60 border border-zinc-800/60 p-5"
            >
              <p className="text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-3">
                Resumen
              </p>
              <p className="text-emerald-400 text-3xl font-bold">
                {totals.calories} <span className="text-zinc-500 text-base font-medium">kcal</span>
              </p>
              <div className="flex gap-4 mt-2 text-sm text-zinc-400">
                <span>
                  <span className="text-zinc-100 font-semibold">P:</span> {totals.protein}g
                </span>
                <span className="text-zinc-600">·</span>
                <span>
                  <span className="text-zinc-100 font-semibold">C:</span> {totals.carbs}g
                </span>
                <span className="text-zinc-600">·</span>
                <span>
                  <span className="text-zinc-100 font-semibold">G:</span> {totals.fat}g
                </span>
              </div>
            </motion.div>

            {saveError && (
              <p className="text-sm text-red-400" role="alert">
                {saveError}
              </p>
            )}

            <button
              type="button"
              onClick={handleSave}
              disabled={foods.length === 0 || saving}
              className={primaryButton}
            >
              {saving && <Spinner />}
              {saving ? "Guardando…" : "Guardar comida"}
            </button>
          </>
        )}
      </div>

      <FoodEditor
        key={String(editor)}
        open={editor !== null}
        food={typeof editor === "number" ? foods[editor] : null}
        onSave={saveFood}
        onDelete={deleteFood}
        onClose={() => setEditor(null)}
      />
    </div>
  );
}
