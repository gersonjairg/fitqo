"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { DetectedFood } from "@/lib/types";
import { FoodItem } from "@/components/meals/FoodItem";

// Mock AI analysis result — TODO: replace with real Gemini API response
const MOCK_DETECTED_FOODS: DetectedFood[] = [
  {
    name: "Arroz blanco",
    grams: 150,
    calories: 195,
    protein: 3.5,
    carbs: 42,
    fat: 0.3,
  },
  {
    name: "Pechuga de pollo",
    grams: 120,
    calories: 198,
    protein: 37,
    carbs: 0,
    fat: 4.3,
  },
  {
    name: "Ensalada mixta",
    grams: 80,
    calories: 15,
    protein: 1.2,
    carbs: 2.8,
    fat: 0.2,
  },
];

// Pre-computed mock totals
const MOCK_TOTALS = {
  calories: 408,
  protein: 42,
  carbs: 35,
  fat: 8,
};

export default function MealResultPage() {
  const router = useRouter();
  const [foods, setFoods] = useState<DetectedFood[]>(MOCK_DETECTED_FOODS);

  // TODO: connect edit flow to an edit modal or inline editor
  function handleEdit(index: number) {
    alert(`Editar: ${foods[index].name} — Función disponible pronto`);
  }

  // TODO: connect to real add-food flow
  function handleAddFood() {
    alert("Agregar alimento — Función disponible pronto");
  }

  // TODO: save meal to DynamoDB via Amplify and navigate to dashboard
  function handleConfirm() {
    alert("Comida registrada — Función disponible pronto");
    router.push("/dashboard");
  }

  // TODO: navigate to correction flow
  function handleCorrect() {
    alert("Corregir — Función disponible pronto");
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col pb-32">
      {/* Header */}
      <div className="pt-14 pb-4 px-5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="w-9 h-9 rounded-full bg-zinc-900 flex items-center justify-center active:scale-95 transition-transform duration-150"
          aria-label="Volver"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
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
          <h1 className="text-zinc-100 text-xl font-bold">Análisis de comida</h1>
          <p className="text-zinc-500 text-sm">Revisa y confirma los alimentos</p>
        </div>
      </div>

      <div className="flex-1 px-5 flex flex-col gap-4">
        {/* Photo placeholder */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="rounded-3xl bg-zinc-900/60 border border-zinc-800/60 flex flex-col items-center justify-center gap-2"
          style={{ aspectRatio: "16/7" }}
          aria-label="Vista previa de la foto"
        >
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-zinc-700"
            aria-hidden="true"
          >
            <path
              d="M9 3H15L17 6H21C21.552 6 22 6.448 22 7V19C22 19.552 21.552 20 21 20H3C2.448 20 2 19.552 2 19V7C2 6.448 2.448 6 3 6H7L9 3Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="12" cy="13" r="3.5" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <p className="text-zinc-700 text-xs font-medium">Sin foto</p>
        </motion.div>

        {/* Detected foods list */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.08, ease: "easeOut" }}
          className="flex flex-col gap-2"
        >
          <p className="text-zinc-400 text-xs font-semibold uppercase tracking-wider px-1">
            Alimentos detectados
          </p>

          {foods.map((food, index) => (
            <FoodItem
              key={`${food.name}-${index}`}
              food={food}
              onEdit={() => handleEdit(index)}
            />
          ))}

          {/* Add food button */}
          <button
            type="button"
            onClick={handleAddFood}
            className="w-full mt-1 py-3 rounded-2xl border border-dashed border-zinc-700 text-zinc-500 text-sm font-medium active:scale-98 transition-transform duration-150 flex items-center justify-center gap-2"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M12 5V19M5 12H19"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            Agregar alimento
          </button>
        </motion.div>

        {/* Summary card */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.16, ease: "easeOut" }}
          className="rounded-3xl bg-zinc-900/60 border border-zinc-800/60 p-5"
        >
          <p className="text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-3">
            Resumen
          </p>
          <p className="text-emerald-400 text-3xl font-bold">
            {MOCK_TOTALS.calories}{" "}
            <span className="text-zinc-500 text-base font-medium">kcal</span>
          </p>
          <div className="flex gap-4 mt-2">
            <span className="text-zinc-400 text-sm">
              <span className="text-zinc-100 font-semibold">P:</span>{" "}
              {MOCK_TOTALS.protein}g
            </span>
            <span className="text-zinc-600">·</span>
            <span className="text-zinc-400 text-sm">
              <span className="text-zinc-100 font-semibold">C:</span>{" "}
              {MOCK_TOTALS.carbs}g
            </span>
            <span className="text-zinc-600">·</span>
            <span className="text-zinc-400 text-sm">
              <span className="text-zinc-100 font-semibold">G:</span>{" "}
              {MOCK_TOTALS.fat}g
            </span>
          </div>
        </motion.div>

        {/* Action buttons */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.22, ease: "easeOut" }}
          className="flex flex-col gap-3 mt-1"
        >
          <button
            type="button"
            onClick={handleConfirm}
            className="w-full py-4 rounded-2xl bg-emerald-500 text-zinc-950 font-bold text-base active:bg-emerald-400 active:scale-[0.98] transition-all duration-150 shadow-lg shadow-emerald-500/20"
          >
            Confirmar
          </button>
          <button
            type="button"
            onClick={handleCorrect}
            className="w-full py-4 rounded-2xl bg-zinc-800 border border-zinc-700 text-zinc-300 font-semibold text-base active:bg-zinc-700 active:scale-[0.98] transition-all duration-150"
          >
            Corregir
          </button>
        </motion.div>
      </div>
    </div>
  );
}
