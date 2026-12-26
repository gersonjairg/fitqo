"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { DetectedFood } from "@/lib/types";
import { scaleFood } from "@/lib/meals/foods";
import { parseNumberText, sanitizeNumberText } from "@/lib/utils/number-input";
import { QuickAdd } from "./QuickAdd";
import { MacroDotLabel } from "./Macros";

type MacroKey = "calories" | "protein" | "carbs" | "fat";

const MACRO_FIELDS: { key: MacroKey; label: string; unit: string; decimal: boolean }[] = [
  { key: "calories", label: "Calorías", unit: "kcal", decimal: false },
  { key: "protein", label: "Proteína", unit: "g", decimal: true },
  { key: "carbs", label: "Carbos", unit: "g", decimal: true },
  { key: "fat", label: "Grasa", unit: "g", decimal: true },
];

const EMPTY_FOOD: DetectedFood = { name: "", grams: 0, calories: 0, protein: 0, carbs: 0, fat: 0 };

interface FoodEditorProps {
  /** The food to edit; null opens the sheet to add a new one. */
  food: DetectedFood | null;
  open: boolean;
  onSave: (food: DetectedFood) => void;
  /** Adding: the quick options (AI estimate, frequent foods) can add several at once. */
  onAddMany: (foods: DetectedFood[]) => void;
  onDelete?: () => void;
  onClose: () => void;
}

type Texts = Record<"grams" | MacroKey, string>;

function toTexts(food: DetectedFood): Texts {
  const show = (n: number) => (n ? String(n) : "");
  return {
    grams: show(food.grams),
    calories: show(food.calories),
    protein: show(food.protein),
    carbs: show(food.carbs),
    fat: show(food.fat),
  };
}

const num = (text: string) => {
  const n = parseNumberText(text);
  return n === "" ? 0 : n;
};

function EditorBody({ food, onSave, onDelete, onClose }: Omit<FoodEditorProps, "open" | "onAddMany">) {
  const isNew = food === null;
  const initial = food ?? EMPTY_FOOD;
  const [name, setName] = useState(initial.name);
  const [texts, setTexts] = useState<Texts>(() => toTexts(initial));
  // Portion changes scale from this reference, so typing "1" on the way to
  // "150" does not lose precision. Editing a macro directly resets it.
  const [reference, setReference] = useState<DetectedFood>(initial);

  const current = (): DetectedFood => ({
    name: name.trim(),
    grams: num(texts.grams),
    calories: num(texts.calories),
    protein: num(texts.protein),
    carbs: num(texts.carbs),
    fat: num(texts.fat),
  });

  function changeGrams(raw: string) {
    const text = sanitizeNumberText(raw, false);
    const grams = num(text);
    if (reference.grams > 0 && grams > 0) {
      const scaled = scaleFood(reference, grams);
      setTexts({ ...toTexts(scaled), grams: text });
    } else {
      setTexts((t) => ({ ...t, grams: text }));
    }
  }

  function changeMacro(key: MacroKey, raw: string, decimal: boolean) {
    const text = sanitizeNumberText(raw, decimal);
    const next = { ...texts, [key]: text };
    setTexts(next);
    setReference({
      name,
      grams: num(next.grams),
      calories: num(next.calories),
      protein: num(next.protein),
      carbs: num(next.carbs),
      fat: num(next.fat),
    });
  }

  const draft = current();
  const valid = draft.name.length > 0 && draft.grams > 0;

  const inputClass =
    "w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-base text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500/60 focus:outline-none";

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSave(draft);
      }}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-zinc-100">
          {isNew ? "Agregar alimento" : "Editar alimento"}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="text-sm font-medium text-zinc-500 active:text-zinc-300"
        >
          Cancelar
        </button>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-zinc-500">Alimento</span>
        <input
          className={inputClass}
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, 60))}
          placeholder="Ej. Arroz blanco"
          autoFocus={isNew}
          enterKeyHint="next"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-zinc-500">
          Porción (g){!isNew && " · las calorías y macros se ajustan solas"}
        </span>
        <input
          className={inputClass}
          inputMode="numeric"
          value={texts.grams}
          onChange={(e) => changeGrams(e.target.value)}
          placeholder="0"
        />
      </label>

      <div className="grid grid-cols-2 gap-3">
        {MACRO_FIELDS.map((field) => (
          <label key={field.key} className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-zinc-500">
              {field.key === "calories" ? (
                `${field.label} (${field.unit})`
              ) : (
                <MacroDotLabel macro={field.key}>
                  {field.label} ({field.unit})
                </MacroDotLabel>
              )}
            </span>
            <input
              className={inputClass}
              inputMode={field.decimal ? "decimal" : "numeric"}
              value={texts[field.key]}
              onChange={(e) => changeMacro(field.key, e.target.value, field.decimal)}
              placeholder="0"
            />
          </label>
        ))}
      </div>

      <button
        type="submit"
        disabled={!valid}
        className="mt-1 w-full rounded-2xl bg-emerald-500 py-4 text-base font-bold text-zinc-950 transition-all active:scale-[0.98] active:bg-emerald-400 disabled:opacity-40"
      >
        {isNew ? "Agregar" : "Guardar cambios"}
      </button>

      {!isNew && onDelete && (
        <button
          type="button"
          onClick={onDelete}
          className="w-full rounded-2xl py-3 text-sm font-semibold text-red-400 active:bg-red-500/10"
        >
          Eliminar alimento
        </button>
      )}
    </form>
  );
}

/** iOS-style bottom sheet (a centered dialog on desktop) to edit or add a food. */
export function FoodEditor({ open, onClose, onAddMany, ...rest }: FoodEditorProps) {
  // Adding starts with the quick options; the numeric form is one tap away.
  const [manual, setManual] = useState(false);
  const quick = rest.food === null && !manual;
  const pressedBackdrop = useRef(false);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 lg:items-center lg:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          // Close only when the press started on the backdrop: selecting text
          // in an input and releasing outside the sheet must not close it.
          onPointerDown={(e) => {
            pressedBackdrop.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            if (pressedBackdrop.current && e.target === e.currentTarget) onClose();
            pressedBackdrop.current = false;
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") onClose();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-lg max-h-[92dvh] overflow-y-auto overscroll-contain rounded-t-3xl border-t border-zinc-800 bg-zinc-900 px-5 pt-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] lg:max-w-md lg:rounded-3xl lg:border lg:pb-6"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            {quick ? (
              <QuickAdd onAdd={onAddMany} onManual={() => setManual(true)} onClose={onClose} />
            ) : (
              <EditorBody onClose={onClose} {...rest} />
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
