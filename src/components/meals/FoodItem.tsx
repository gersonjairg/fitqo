"use client";

import { DetectedFood } from "@/lib/types";

interface FoodItemProps {
  food: DetectedFood;
  onEdit?: () => void;
}

export function FoodItem({ food, onEdit }: FoodItemProps) {
  return (
    <div className="bg-zinc-900/60 rounded-2xl p-4 flex items-center justify-between gap-3">
      {/* Food info */}
      <div className="flex-1 min-w-0">
        <p className="text-zinc-100 font-semibold text-sm truncate">{food.name}</p>
        <p className="text-zinc-500 text-xs mt-0.5">
          {food.grams}g &middot; {food.calories} kcal
        </p>
      </div>

      {/* Edit button */}
      <button
        type="button"
        onClick={onEdit}
        className="flex-shrink-0 px-3 py-1.5 rounded-xl bg-zinc-700 text-zinc-300 text-xs font-medium active:scale-95 transition-transform duration-150"
        aria-label={`Editar ${food.name}`}
      >
        Editar
      </button>
    </div>
  );
}
