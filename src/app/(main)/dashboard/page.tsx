"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Meal, Workout, Streak, DailyLog } from "@/lib/types";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Format a number with comma thousands separator */
function formatNumber(n: number): string {
  return n.toLocaleString("es-MX");
}

/** Return today's date formatted in Spanish, e.g. "Jueves, 19 de diciembre" */
function formatSpanishDate(date: Date): string {
  return date.toLocaleDateString("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

/** Capitalise the first letter of a string */
function capitalise(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ---------------------------------------------------------------------------
// Mock data
// TODO: Replace with real data from Amplify
// ---------------------------------------------------------------------------

const MOCK_USER_NAME = "Gerson";

const MOCK_DAILY_LOG: DailyLog = {
  id: "mock-daily-log-1",
  userId: "mock-user-1",
  date: new Date().toISOString().split("T")[0],
  totalCalories: 1450,
  totalProtein: 85,
  totalCarbs: 120,
  totalFat: 45,
  targetCalories: 2200,
  targetProtein: 160,
  targetCarbs: 220,
  targetFat: 73,
  mealsCount: 3,
  didWorkout: true,
  macrosOnTarget: false,
  currentWorkoutStreak: 13,
  currentNutritionStreak: 8,
  currentCombinedStreak: 8,
};

const MOCK_MEALS: Array<{ id: string; label: string; emoji: string; calories: number }> = [
  { id: "m1", label: "Desayuno", emoji: "🍳", calories: 380 },
  { id: "m2", label: "Almuerzo", emoji: "🥗", calories: 620 },
  { id: "m3", label: "Snack", emoji: "🍌", calories: 150 },
];

const MOCK_WORKOUT = {
  label: "Pecho + Tríceps",
  duration: 60,
};

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

/** Circular SVG progress ring */
function CaloriesRing({
  consumed,
  target,
}: {
  consumed: number;
  target: number;
}) {
  const SIZE = 220;
  const STROKE = 16;
  const RADIUS = (SIZE - STROKE) / 2;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  const progress = Math.min(consumed / target, 1);
  const dash = progress * CIRCUMFERENCE;

  return (
    <div className="relative flex items-center justify-center" style={{ width: SIZE, height: SIZE }}>
      {/* SVG ring */}
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        style={{ transform: "rotate(-90deg)" }}
      >
        {/* Background track */}
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="#27272a" /* zinc-800 */
          strokeWidth={STROKE}
        />
        {/* Progress arc */}
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="#10b981" /* emerald-500 */
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${CIRCUMFERENCE}`}
          style={{ transition: "stroke-dasharray 0.6s ease" }}
        />
      </svg>

      {/* Center text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
        <span className="text-5xl font-bold tracking-tight text-zinc-50">
          {formatNumber(consumed)}
        </span>
        <span className="text-sm text-zinc-400 font-medium">
          de {formatNumber(target)} kcal
        </span>
        <span className="text-xs text-zinc-500 mt-1">
          {formatNumber(target - consumed)} restantes
        </span>
      </div>
    </div>
  );
}

/** Single macro progress card */
function MacroCard({
  label,
  consumed,
  target,
  accentColor,
}: {
  label: string;
  consumed: number;
  target: number;
  accentColor: string;
}) {
  const pct = Math.min((consumed / target) * 100, 100);

  return (
    <div className="flex-1 bg-zinc-900/60 border border-zinc-800/60 rounded-3xl p-3 flex flex-col gap-2">
      <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
        {label}
      </span>
      {/* Progress bar */}
      <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: accentColor }}
        />
      </div>
      <span className="text-xs font-medium text-zinc-300">
        {consumed}g{" "}
        <span className="text-zinc-500">/ {target}g</span>
      </span>
    </div>
  );
}

/** Single meal list row */
function MealRow({
  emoji,
  label,
  calories,
}: {
  emoji: string;
  label: string;
  calories: number;
}) {
  return (
    <div className="flex items-center gap-3 bg-zinc-900/60 border border-zinc-800/60 rounded-2xl px-4 py-3">
      <span className="text-2xl">{emoji}</span>
      <span className="flex-1 text-sm font-semibold text-zinc-200">{label}</span>
      <span className="text-sm font-medium text-zinc-400">
        {formatNumber(calories)} kcal
      </span>
    </div>
  );
}

/** Streak list item */
function StreakItem({ icon, label, days }: { icon: string; label: string; days: number }) {
  return (
    <div className="flex items-center gap-3 py-2 border-b border-zinc-800/60 last:border-0">
      <span className="text-xl">{icon}</span>
      <span className="flex-1 text-sm text-zinc-300">{label}</span>
      <span className="text-sm font-bold text-emerald-400">{days} días</span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Framer Motion variants
// ---------------------------------------------------------------------------
const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, delay: i * 0.08, ease: "easeOut" as const },
  }),
};

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function DashboardPage() {
  const log = MOCK_DAILY_LOG;
  const [today, setToday] = useState("");

  useEffect(() => {
    setToday(capitalise(formatSpanishDate(new Date())));
  }, []);

  const sections = [
    // 0 — header
    <section key="header" className="pt-4 pb-2 flex items-start justify-between">
      <div>
        <h1 className="text-2xl font-bold text-zinc-50">
          Hola, {MOCK_USER_NAME} 👋
        </h1>
        <p className="text-sm text-zinc-400 mt-0.5">{today}</p>
      </div>
      {/* Streak badge */}
      <div className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 rounded-full px-3 py-1.5 mt-1">
        <span className="text-sm font-bold text-zinc-50">{log.currentWorkoutStreak} días</span>
        <span className="text-base">🔥</span>
      </div>
    </section>,

    // 1 — calories ring card
    <section key="calories" className="flex flex-col items-center bg-zinc-900/60 border border-zinc-800/60 rounded-3xl py-6 shadow-xl">
      <span className="text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-4">
        Calorías de hoy
      </span>
      <CaloriesRing consumed={log.totalCalories} target={log.targetCalories} />
    </section>,

    // 2 — macros row
    <section key="macros" className="flex gap-3">
      <MacroCard
        label="Proteína"
        consumed={log.totalProtein}
        target={log.targetProtein}
        accentColor="#60a5fa" /* blue-400 */
      />
      <MacroCard
        label="Carbos"
        consumed={log.totalCarbs}
        target={log.targetCarbs}
        accentColor="#fbbf24" /* amber-400 */
      />
      <MacroCard
        label="Grasa"
        consumed={log.totalFat}
        target={log.targetFat}
        accentColor="#fb7185" /* rose-400 */
      />
    </section>,

    // 3 — today's meals
    <section key="meals" className="flex flex-col gap-3">
      <h2 className="text-base font-bold text-zinc-100">Comidas de hoy</h2>
      <div className="flex flex-col gap-2">
        {MOCK_MEALS.map((meal) => (
          <MealRow
            key={meal.id}
            emoji={meal.emoji}
            label={meal.label}
            calories={meal.calories}
          />
        ))}
      </div>
      {/* Log meal CTA */}
      <button className="w-full mt-1 py-3 rounded-2xl border border-emerald-500/50 text-emerald-400 text-sm font-semibold hover:bg-emerald-500/10 active:bg-emerald-500/20 transition-colors">
        + Registrar comida
      </button>
    </section>,

    // 4 — workout section
    <section key="workout" className="bg-zinc-900/60 border border-zinc-800/60 rounded-3xl px-4 py-4 flex flex-col gap-3">
      <h2 className="text-base font-bold text-zinc-100">Entreno de hoy</h2>
      {log.didWorkout ? (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
            <svg
              className="w-4 h-4 text-emerald-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-zinc-200">
              {MOCK_WORKOUT.label}
            </span>
            <span className="text-xs text-zinc-500">{MOCK_WORKOUT.duration} min</span>
          </div>
        </div>
      ) : (
        <button className="w-full py-3 rounded-2xl border border-zinc-700 text-zinc-400 text-sm font-semibold hover:bg-zinc-800/50 active:bg-zinc-800 transition-colors">
          Registrar entreno
        </button>
      )}
    </section>,

    // 5 — streaks section
    <section key="streaks" className="bg-zinc-900/60 border border-zinc-800/60 rounded-3xl px-4 py-4 flex flex-col gap-1">
      <h2 className="text-base font-bold text-zinc-100 mb-2">Rachas</h2>
      <StreakItem icon="🏋️" label="Entreno" days={log.currentWorkoutStreak} />
      <StreakItem icon="🥗" label="Nutrición" days={log.currentNutritionStreak} />
      <StreakItem icon="⭐" label="Combinada" days={log.currentCombinedStreak} />
    </section>,
  ];

  return (
    <div className="min-h-dvh bg-zinc-950">
      <div className="max-w-lg mx-auto px-4 pb-8 flex flex-col gap-5">
        {sections.map((section, i) => (
          <motion.div
            key={section.key}
            custom={i}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
          >
            {section}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
