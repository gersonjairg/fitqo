"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { TDEEResult } from "@/lib/types";
import { macroStyle } from "@/components/meals/Macros";
import { EmojiText } from "@/components/shared/Emoji";

interface ResultsScreenProps {
  result: TDEEResult;
  onStart: () => void;
  saving?: boolean;
  error?: string | null;
}

function useCountUp(target: number, duration = 1200) {
  const [value, setValue] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const startTime = performance.now();
    const startValue = 0;

    function tick(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(startValue + (target - startValue) * eased));
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [target, duration]);

  return value;
}

function MacroCard({
  label,
  value,
  unit,
  color,
  delay,
}: {
  label: string;
  value: number;
  unit: string;
  color: string;
  delay: number;
}) {
  const animated = useCountUp(value, 1000);
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="flex flex-col items-center gap-1 rounded-3xl bg-zinc-900 border border-zinc-800/60 py-4 flex-1 shadow-sm"
    >
      <span className={`text-2xl font-bold ${color}`}>{animated}</span>
      <span className="text-xs text-zinc-500">{unit}</span>
      <span className="text-xs font-medium text-zinc-400">{label}</span>
    </motion.div>
  );
}

export default function ResultsScreen({ result, onStart, saving = false, error = null }: ResultsScreenProps) {
  const animatedCalories = useCountUp(result.targetCalories, 1400);
  const goalDiff = result.targetCalories - result.maintenanceCalories;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <p className="text-zinc-400 text-sm mb-1">Tu objetivo diario</p>
        <div className="flex items-end justify-center gap-2">
          <span className="text-7xl font-black text-white tabular-nums">
            {animatedCalories.toLocaleString()}
          </span>
          <span className="text-zinc-500 text-xl mb-3">kcal</span>
        </div>
        <p className="text-zinc-400 text-xs mt-2">
          Mantenimiento: {result.maintenanceCalories.toLocaleString()} kcal
          {goalDiff !== 0 && (
            <> · Objetivo: {goalDiff > 0 ? "+" : "−"}{Math.abs(goalDiff)} kcal</>
          )}
        </p>
        <p className="text-zinc-500 text-xs mt-1">
          Metabolismo basal: {result.bmr.toLocaleString()} kcal
        </p>
      </motion.div>

      {/* Divider */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        className="h-px bg-zinc-800 origin-left"
      />

      {/* Macro breakdown */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="flex flex-col gap-3"
      >
        <p className="text-sm font-medium text-zinc-400 text-center">
          Macros diarios
        </p>
        <div className="flex gap-3">
          <MacroCard
            label="Proteína"
            value={result.targetProtein}
            unit="g"
            color={macroStyle("protein").text}
            delay={0.6}
          />
          <MacroCard
            label="Carbos"
            value={result.targetCarbs}
            unit="g"
            color={macroStyle("carbs").text}
            delay={0.75}
          />
          <MacroCard
            label="Grasa"
            value={result.targetFat}
            unit="g"
            color={macroStyle("fat").text}
            delay={0.9}
          />
        </div>
      </motion.div>

      {/* Info callout */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.4 }}
        className="rounded-2xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-3"
      >
        <p className="text-xs text-emerald-400 leading-relaxed">
          Estos objetivos se adaptarán semanalmente según tu progreso. Registra
          comidas y entrenamientos de forma constante para mejores resultados.
        </p>
      </motion.div>

      {error && (
        <p role="alert" className="text-sm text-red-400 text-center -mb-3">
          {error}
        </p>
      )}

      {/* CTA */}
      <motion.button
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.1, duration: 0.4 }}
        onClick={onStart}
        disabled={saving}
        className="w-full rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 disabled:opacity-60 text-white font-bold text-base py-4 transition-colors shadow-sm"
      >
        {saving ? "Guardando..." : <EmojiText text="¡Empezar! 🚀" />}
      </motion.button>
    </div>
  );
}
