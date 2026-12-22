"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { DetectedFood } from "@/lib/types";
import { sumFoods } from "@/lib/meals/foods";
import { FoodItem } from "./FoodItem";
import { FoodEditor } from "./FoodEditor";

export const primaryButton =
  "w-full py-4 rounded-2xl bg-emerald-500 text-zinc-950 font-bold text-base hover:bg-emerald-400 active:bg-emerald-400 active:scale-[0.98] transition-all duration-150 shadow-lg shadow-emerald-500/20 disabled:opacity-40 disabled:shadow-none flex items-center justify-center gap-2";
export const secondaryButton =
  "w-full py-3.5 rounded-2xl bg-zinc-800 border border-zinc-700 text-zinc-200 font-semibold text-sm hover:bg-zinc-700 active:bg-zinc-700 active:scale-[0.98] transition-all duration-150 flex items-center justify-center gap-2";

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block h-5 w-5 rounded-full border-2 border-current border-t-transparent animate-spin ${className}`}
      aria-hidden
    />
  );
}

/** Which food the editor sheet is showing: an index, "new", or closed. */
type EditorTarget = number | "new" | null;

/**
 * Editable foods list of a meal: rows, "add food", the edit sheet and the
 * totals. The parent owns the list; this component owns which row is open.
 */
export function MealFoods({
  foods,
  onChange,
  title = "Alimentos",
  hint,
  startAdding = false,
}: {
  foods: DetectedFood[];
  onChange: (foods: DetectedFood[]) => void;
  title?: string;
  hint?: string;
  /** Open the "add food" sheet right away (manual entry). */
  startAdding?: boolean;
}) {
  const [editor, setEditor] = useState<EditorTarget>(startAdding ? "new" : null);
  const totals = sumFoods(foods);

  function saveFood(food: DetectedFood) {
    onChange(
      typeof editor === "number" ? foods.map((f, i) => (i === editor ? food : f)) : [...foods, food],
    );
    setEditor(null);
  }

  function deleteFood() {
    if (typeof editor !== "number") return;
    onChange(foods.filter((_, i) => i !== editor));
    setEditor(null);
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="flex flex-col gap-2"
      >
        <p className="text-zinc-400 text-xs font-semibold uppercase tracking-wider px-1">{title}</p>

        {foods.length === 0 && (
          <p className="px-1 py-2 text-sm text-zinc-500">Aún no agregas alimentos.</p>
        )}

        {foods.map((food, index) => (
          <FoodItem key={`${food.name}-${index}`} food={food} onEdit={() => setEditor(index)} />
        ))}

        <button
          type="button"
          onClick={() => setEditor("new")}
          className="w-full mt-1 py-3 rounded-2xl border border-dashed border-zinc-700 text-zinc-400 text-sm font-medium hover:border-zinc-500 hover:text-zinc-200 active:scale-[0.98] transition-all duration-150 flex items-center justify-center gap-2"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          Agregar alimento
        </button>

        {hint && <p className="px-1 pt-1 text-xs leading-relaxed text-zinc-500">{hint}</p>}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.08, ease: "easeOut" }}
        className="rounded-3xl bg-zinc-900/60 border border-zinc-800/60 p-5"
      >
        <p className="text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-3">Resumen</p>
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

      <FoodEditor
        key={String(editor)}
        open={editor !== null}
        food={typeof editor === "number" ? foods[editor] : null}
        onSave={saveFood}
        onAddMany={(added) => {
          onChange([...foods, ...added]);
          setEditor(null);
        }}
        onDelete={deleteFood}
        onClose={() => setEditor(null)}
      />
    </>
  );
}

/** Screen header with a round back button (meal result and meal detail). */
export function MealHeader({
  title,
  subtitle,
  onBack,
}: {
  title: string;
  subtitle?: string;
  onBack: () => void;
}) {
  return (
    <div className="pt-14 lg:pt-10 pb-4 px-5 flex items-center gap-3">
      <button
        type="button"
        onClick={onBack}
        className="w-9 h-9 shrink-0 rounded-full bg-zinc-900 flex items-center justify-center hover:bg-zinc-800 active:scale-95 transition-all duration-150"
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
      <div className="min-w-0">
        <h1 className="text-zinc-100 text-xl font-bold truncate">{title}</h1>
        {subtitle && <p className="text-zinc-500 text-sm truncate">{subtitle}</p>}
      </div>
    </div>
  );
}

/**
 * Two-column layout on desktop (photo + meal type | foods + actions), a single
 * column on mobile.
 */
export const mealLayout = {
  page: "min-h-dvh bg-zinc-950 flex flex-col pb-32 lg:pb-12 mx-auto w-full max-w-lg lg:max-w-5xl",
  grid: "flex-1 px-5 flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8",
  column: "flex flex-col gap-4",
};
