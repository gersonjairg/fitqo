import {
  DAY_MILESTONES,
  WEEK_MILESTONES,
  type Streaks,
  addDays,
  formatCount,
  milestoneReached,
} from "./streaks";

export interface StreakAlert {
  /** Stable per occurrence, to remember a dismissal. */
  key: string;
  tone: "celebrate" | "warning" | "info";
  emoji: string;
  title: string;
  body: string;
}

/** From this hour on, remind about a nutrition streak not secured yet today. */
export const NUTRITION_REMINDER_HOUR = 17;

const NUTRITION_MILESTONE_TEXT: Record<number, string> = {
  7: "¡Una semana entera cumpliendo tu nutrición!",
  14: "¡Dos semanas seguidas! Ya se está volviendo hábito.",
  30: "¡Un mes completo cumpliendo tu nutrición!",
  60: "¡Dos meses sin fallar! Esto ya es parte de ti.",
  90: "¡Tres meses seguidos! Pocos llegan hasta aquí.",
  180: "¡Medio año cumpliendo tu nutrición!",
  365: "¡Un año entero! Eres una leyenda.",
};

const WORKOUT_MILESTONE_TEXT: Record<number, string> = {
  4: "¡Un mes cumpliendo tu meta de entrenos!",
  8: "¡Dos meses entrenando sin fallar tu meta!",
  12: "¡Tres meses de constancia en el gym!",
  26: "¡Medio año cumpliendo tu meta de entrenos!",
  52: "¡Un año entero entrenando con constancia!",
};

function milestoneAlert(streaks: Streaks): StreakAlert | null {
  const { nutrition, workout } = streaks;
  // Only once the day/week counting toward it is secured. Food first.
  const candidates = [
    nutrition.today === "done" && {
      type: "nutrition",
      run: nutrition.current,
      milestone: milestoneReached(nutrition.current.count, DAY_MILESTONES),
      text: NUTRITION_MILESTONE_TEXT,
      unit: "day" as const,
    },
    workout.thisWeek.met && {
      type: "workout",
      run: workout.current,
      milestone: milestoneReached(workout.current.count, WEEK_MILESTONES),
      text: WORKOUT_MILESTONE_TEXT,
      unit: "week" as const,
    },
  ];
  for (const c of candidates) {
    if (!c || !c.milestone) continue;
    return {
      key: `milestone:${c.type}:${c.milestone}:${c.run.start}`,
      tone: "celebrate",
      emoji: "🎉",
      title: c.text[c.milestone] ?? `¡${formatCount(c.milestone, c.unit)} seguidas!`,
      body: "Sigue así: cada día cuenta.",
    };
  }
  return null;
}

/** The most relevant message right now, or null. */
export function streakAlert(streaks: Streaks, hour: number, today: string): StreakAlert | null {
  const milestone = milestoneAlert(streaks);
  if (milestone) return milestone;

  const { nutrition, workout } = streaks;

  const yesterday = addDays(today, -1);
  if (nutrition.current.count > 0 && nutrition.frozenDays.has(yesterday)) {
    return {
      key: `frozen:nutrition:${yesterday}`,
      tone: "info",
      emoji: "🧊",
      title: "Un protector salvó tu racha",
      body: `Ayer no cumpliste, pero tu racha de ${formatCount(nutrition.current.count, "day")} sigue viva.`,
    };
  }

  if (workout.lost) {
    return {
      key: `lost:workout:${workout.current.start}:${workout.current.count}`,
      tone: "info",
      emoji: "💪",
      title: `Tu racha de ${formatCount(workout.current.count, "week")} termina esta semana`,
      body: "Ya no alcanzas tu meta de entrenos, pero el lunes empiezas una nueva.",
    };
  }

  if (nutrition.current.count > 0 && nutrition.today === "pending" && hour >= NUTRITION_REMINDER_HOUR) {
    const missing = [
      nutrition.remaining.calories > 0 ? `${nutrition.remaining.calories.toLocaleString("es-MX")} kcal` : null,
      nutrition.remaining.protein > 0 ? `${nutrition.remaining.protein} g de proteína` : null,
    ].filter(Boolean);
    return {
      key: `risk:nutrition:${nutrition.current.start}:${nutrition.current.count}`,
      tone: "warning",
      emoji: "🔥",
      title: `No pierdas tu racha de ${formatCount(nutrition.current.count, "day")}`,
      body:
        (missing.length > 0 ? `Hoy te faltan ${missing.join(" y ")}.` : "Registra lo que comiste hoy.") +
        (nutrition.freezes > 0 ? " Si no llegas, un protector 🧊 la cuidará." : ""),
    };
  }

  if (workout.atRisk) {
    const needed = workout.thisWeek.goal - workout.thisWeek.done;
    return {
      key: `risk:workout:${workout.current.start}:${workout.current.count}:${workout.thisWeek.done}`,
      tone: "warning",
      emoji: "🏋️",
      title: `No pierdas tu racha de ${formatCount(workout.current.count, "week")}`,
      body: `Te ${needed === 1 ? "falta 1 entreno" : `faltan ${needed} entrenos`} esta semana para cumplir tu meta.`,
    };
  }

  return null;
}
