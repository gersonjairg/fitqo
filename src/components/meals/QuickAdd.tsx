"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { DetectedFood } from "@/lib/types";
import { sumFoods } from "@/lib/meals/foods";
import { AnalysisRateLimitedError, estimateFoods, getFrequentFoods } from "@/lib/data/meals";

const MAX_DESCRIPTION = 300;

type Estimate =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; foods: DetectedFood[] }
  | { status: "failed"; message: string };

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function FoodLine({ food }: { food: DetectedFood }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="block truncate text-sm font-semibold text-zinc-100">{food.name}</span>
      <span className="block text-xs text-zinc-500">
        {food.grams} g · {food.calories} kcal · P {food.protein} · C {food.carbs} · G {food.fat}
      </span>
    </span>
  );
}

/**
 * The fast ways to add a food without knowing its calories: describe it and
 * let the AI estimate it, or pick one of the user's frequent foods. Typing the
 * numbers by hand is the last option (onManual).
 */
export function QuickAdd({
  onAdd,
  onManual,
  onClose,
}: {
  onAdd: (foods: DetectedFood[]) => void;
  onManual: () => void;
  onClose: () => void;
}) {
  const [description, setDescription] = useState("");
  const [estimate, setEstimate] = useState<Estimate>({ status: "idle" });
  const [frequent, setFrequent] = useState<DetectedFood[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    getFrequentFoods()
      .then((foods) => !cancelled && setFrequent(foods))
      .catch(() => !cancelled && setFrequent([]));
    return () => {
      cancelled = true;
    };
  }, []);

  async function calculate() {
    const text = description.trim();
    if (!text || estimate.status === "loading") return;
    setEstimate({ status: "loading" });
    try {
      const result = await estimateFoods(text);
      setEstimate(
        result.isFood && result.foods.length > 0
          ? { status: "done", foods: result.foods }
          : { status: "failed", message: "No reconocimos alimentos en ese texto. Prueba con algo como “2 huevos fritos”." },
      );
    } catch (error) {
      setEstimate({
        status: "failed",
        message:
          error instanceof AnalysisRateLimitedError
            ? "La IA está saturada en este momento. Intenta en unos segundos o ingrésalo manualmente."
            : "No pudimos calcularlo. Revisa tu conexión e intenta de nuevo.",
      });
    }
  }

  const estimated = estimate.status === "done" ? estimate.foods : [];
  const estimatedTotal = sumFoods(estimated);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-zinc-100">Agregar alimento</h2>
        <button
          type="button"
          onClick={onClose}
          className="text-sm font-medium text-zinc-500 hover:text-zinc-300 active:text-zinc-300"
        >
          Cancelar
        </button>
      </div>

      {/* Describe it: the AI estimates grams, calories and macros. */}
      <form
        className="flex flex-col gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void calculate();
        }}
      >
        <label htmlFor="food-description" className="text-xs font-medium text-zinc-500">
          ¿Qué comiste? Escríbelo como lo dirías
        </label>
        <textarea
          id="food-description"
          rows={3}
          className="w-full resize-none rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-base leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500/60 focus:outline-none"
          value={description}
          onChange={(e) => {
            setDescription(e.target.value.slice(0, MAX_DESCRIPTION));
            if (estimate.status !== "loading") setEstimate({ status: "idle" });
          }}
          onKeyDown={(e) => {
            // Enter adds a line; Ctrl/⌘ + Enter calculates.
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              void calculate();
            }
          }}
          placeholder="Ej. 2 tazas de arroz con 1 huevo frito y medio aguacate"
          autoFocus
        />
        <div className="flex items-center justify-between gap-3">
          <p className="px-1 text-xs text-zinc-600">
            Tazas, unidades, cucharadas o marcas.{" "}
            <span className="tabular-nums">
              {description.length}/{MAX_DESCRIPTION}
            </span>
          </p>
          <button
            type="submit"
            disabled={!description.trim() || estimate.status === "loading"}
            className="flex shrink-0 items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-zinc-950 transition-all hover:bg-emerald-400 active:scale-[0.97] disabled:opacity-40"
          >
            {estimate.status === "loading" && (
              <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            )}
            {estimate.status === "loading" ? "Calculando…" : "Calcular con IA"}
          </button>
        </div>

        <AnimatePresence initial={false}>
          {estimate.status === "failed" && (
            <motion.p
              key="failed"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="px-1 text-sm text-amber-400"
              role="alert"
            >
              {estimate.message}
            </motion.p>
          )}
          {estimate.status === "done" && (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-1 flex flex-col gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-3"
            >
              <div className="flex flex-col gap-2">
                {estimated.map((food, i) => (
                  <div key={`${food.name}-${i}`} className="flex items-center gap-2">
                    <FoodLine food={food} />
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onAdd(estimated)}
                className="w-full rounded-2xl bg-emerald-500 py-3 text-sm font-bold text-zinc-950 transition-all hover:bg-emerald-400 active:scale-[0.98]"
              >
                Agregar {estimated.length > 1 ? `${estimated.length} alimentos` : "alimento"} ·{" "}
                {estimatedTotal.calories} kcal
              </button>
              <p className="text-center text-xs leading-relaxed text-zinc-500">
                Es una estimación de la IA y puede variar. Si es un producto empacado, compárala con la
                tabla nutricional; luego puedes ajustar cada alimento.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      {/* The user's own history: one tap to log it again. */}
      <div className="flex flex-col gap-2">
        <p className="px-1 text-xs font-semibold uppercase tracking-wider text-zinc-500">Tus frecuentes</p>
        {frequent === null ? (
          <div className="flex flex-col gap-2 animate-pulse" aria-hidden>
            {[0, 1].map((i) => (
              <div key={i} className="h-[52px] rounded-2xl bg-zinc-800/50" />
            ))}
          </div>
        ) : frequent.length === 0 ? (
          <p className="px-1 text-sm text-zinc-500">
            Aquí aparecerán los alimentos que registres seguido, para agregarlos con un toque.
          </p>
        ) : (
          <div className="flex max-h-56 flex-col gap-1.5 overflow-y-auto pr-1">
            {frequent.map((food) => (
              <button
                key={food.name}
                type="button"
                onClick={() => onAdd([food])}
                className="flex items-center gap-3 rounded-2xl bg-zinc-800/50 px-3 py-2.5 text-left transition-colors hover:bg-zinc-800 active:scale-[0.99]"
                aria-label={`Agregar ${food.name}`}
              >
                <FoodLine food={food} />
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                  <PlusIcon />
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onManual}
        className="w-full rounded-2xl border border-zinc-700 py-3 text-sm font-semibold text-zinc-300 transition-colors hover:bg-zinc-800"
      >
        Ya sé las calorías: ingresarlas a mano
      </button>
    </div>
  );
}
