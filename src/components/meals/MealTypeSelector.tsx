"use client";

import { MealType } from "@/lib/types";

// Spanish labels for each meal type
const MEAL_TYPE_LABELS: Record<MealType, string> = {
  breakfast: "Desayuno",
  lunch: "Almuerzo",
  dinner: "Cena",
  snack: "Snack",
};

const MEAL_TYPE_ORDER: MealType[] = ["breakfast", "lunch", "dinner", "snack"];

interface MealTypeSelectorProps {
  selected: MealType;
  onChange: (type: MealType) => void;
}

export function MealTypeSelector({ selected, onChange }: MealTypeSelectorProps) {
  return (
    <div
      className="flex gap-2 overflow-x-auto scrollbar-none px-1 py-1"
      role="group"
      aria-label="Tipo de comida"
    >
      {MEAL_TYPE_ORDER.map((type) => {
        const isSelected = selected === type;
        return (
          <button
            key={type}
            type="button"
            onClick={() => onChange(type)}
            aria-pressed={isSelected}
            className={[
              "flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 active:scale-95",
              isSelected
                ? "bg-emerald-500 text-zinc-950"
                : "bg-zinc-900 text-zinc-400 border border-zinc-800/60",
            ].join(" ")}
          >
            {MEAL_TYPE_LABELS[type]}
          </button>
        );
      })}
    </div>
  );
}
