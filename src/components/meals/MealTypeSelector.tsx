"use client";

import { MealType } from "@/lib/types";
import { mealTypeInfo } from "@/lib/meals/meal-types";
import { IconTile } from "@/components/shared/IconTile";

const MEAL_TYPE_ORDER: MealType[] = ["breakfast", "lunch", "dinner", "snack"];

interface MealTypeSelectorProps {
  selected: MealType;
  onChange: (type: MealType) => void;
}

export function MealTypeSelector({ selected, onChange }: MealTypeSelectorProps) {
  return (
    // Four fixed columns: every type fits on a phone without scrolling.
    <div className="grid grid-cols-4 gap-2" role="group" aria-label="Tipo de comida">
      {MEAL_TYPE_ORDER.map((type) => {
        const isSelected = selected === type;
        const info = mealTypeInfo(type);
        return (
          <button
            key={type}
            type="button"
            onClick={() => onChange(type)}
            aria-pressed={isSelected}
            className={[
              "flex flex-col items-center gap-1.5 rounded-2xl border py-2.5 text-xs font-semibold transition-all duration-200 active:scale-95",
              isSelected
                ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                : "border-zinc-800/60 bg-zinc-900 text-zinc-400",
            ].join(" ")}
          >
            <IconTile icon={info.icon} tone={isSelected ? "brand" : info.tone} size="sm" />
            {info.label}
          </button>
        );
      })}
    </div>
  );
}
