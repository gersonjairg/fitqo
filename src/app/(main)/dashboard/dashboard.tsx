"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { getMyProfile, type UserProfile } from "@/lib/data/profile";
import { listMealsForDate, listWorkoutsForDate, type Meal, type Workout } from "@/lib/data/today";
import { localDateString } from "@/lib/utils/date";
import { mealTypeInfo, shortTime } from "@/lib/meals/meal-types";
import { parseFoods } from "@/lib/meals/foods";
import { PasskeyPrompt } from "@/components/shared/PasskeyPrompt";
import { StreakBanner } from "@/components/streaks/StreakBanner";
import { StreakRules, StreakSummary } from "@/components/streaks/StreakSummary";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { Avatar } from "@/components/profile/ProfilePhoto";
import { importProviderPhotoOnce } from "@/lib/profile/photo";
import { loadStreaks } from "@/lib/data/streaks";
import { type Streaks, formatCount } from "@/lib/streaks/streaks";
import { formatDuration, workoutGroups, workoutTitle } from "@/lib/workouts/workout-types";
import { Emoji } from "@/components/shared/Emoji";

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


interface DashboardData {
  profile: UserProfile;
  meals: Meal[];
  workouts: Workout[];
  todayLabel: string;
}

function DashboardSkeleton() {
  return (
    <div className="min-h-dvh bg-zinc-950">
      <div className="max-w-lg lg:max-w-5xl mx-auto px-4 lg:px-8 pb-8 pt-4 lg:pt-10 flex flex-col gap-5 animate-pulse">
        <div className="h-12 w-48 rounded-2xl bg-zinc-900" />
        <div className="h-72 rounded-3xl bg-zinc-900" />
        <div className="flex gap-3">
          <div className="h-20 flex-1 rounded-3xl bg-zinc-900" />
          <div className="h-20 flex-1 rounded-3xl bg-zinc-900" />
          <div className="h-20 flex-1 rounded-3xl bg-zinc-900" />
        </div>
        <div className="h-32 rounded-3xl bg-zinc-900" />
      </div>
    </div>
  );
}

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
  const progress = target > 0 ? Math.min(consumed / target, 1) : 0;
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
          {formatNumber(Math.max(target - consumed, 0))} restantes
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
  const pct = target > 0 ? Math.min((consumed / target) * 100, 100) : 0;

  return (
    <div className="flex-1 rounded-2xl bg-zinc-950/50 p-3 flex flex-col gap-2">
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

/** Single meal list row: opens the meal to view, correct or delete it. */
function MealRow({
  href,
  emoji,
  label,
  detail,
  calories,
}: {
  href: string;
  emoji: string;
  label: string;
  detail: string;
  calories: number;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 bg-zinc-900/60 border border-zinc-800/60 rounded-2xl px-4 py-3 hover:bg-zinc-900 hover:border-zinc-700 active:scale-[0.99] transition-all"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-zinc-800/80" aria-hidden>
        <Emoji emoji={emoji} size={26} />
      </span>
      <span className="flex-1 min-w-0">
        <span className="block text-sm font-semibold text-zinc-200">{label}</span>
        {detail && <span className="block text-xs text-zinc-500 truncate">{detail}</span>}
      </span>
      <span className="text-sm font-medium text-zinc-400 shrink-0">
        {formatNumber(calories)} kcal
      </span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0 text-zinc-600">
        <path d="M9 6L15 12L9 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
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
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loadError, setLoadError] = useState(false);
  // Loaded after the day's data, so the dashboard shows up first.
  const [streaks, setStreaks] = useState<Streaks | null>(null);
  const [streaksFailed, setStreaksFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const profile = await getMyProfile();
      if (!profile) {
        // No profile yet: the user still has to complete onboarding.
        router.replace("/onboarding");
        return;
      }
      // Streaks scan the whole history: don't make the day's data wait.
      loadStreaks(profile)
        .then((result) => {
          if (!cancelled) setStreaks(result);
        })
        .catch(() => {
          if (!cancelled) setStreaksFailed(true);
        });
      const now = new Date();
      const date = localDateString(now);
      const [meals, workouts] = await Promise.all([
        listMealsForDate(date),
        listWorkoutsForDate(date),
      ]);
      if (!cancelled) {
        setData({ profile, meals, workouts, todayLabel: capitalise(formatSpanishDate(now)) });
      }
      // First visit after a Google/Facebook sign-in: bring their photo.
      importProviderPhotoOnce(profile)
        .then((updated) => {
          if (updated && !cancelled) setData((d) => (d ? { ...d, profile: updated } : d));
        })
        .catch(() => {}); // the initial stays
    }
    load().catch(() => {
      if (!cancelled) setLoadError(true);
    });
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (loadError) {
    return (
      <div className="min-h-dvh bg-zinc-950 flex flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-sm text-zinc-400">No pudimos cargar tus datos.</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-2xl bg-emerald-500 active:bg-emerald-600 text-white font-bold text-sm px-6 py-3"
        >
          Reintentar
        </button>
      </div>
    );
  }

  if (!data) return <DashboardSkeleton />;

  const { profile, meals, workouts, todayLabel } = data;
  const sum = (pick: (m: Meal) => number | null | undefined, final: (m: Meal) => number | null | undefined) =>
    meals.reduce((acc, m) => acc + (final(m) ?? pick(m) ?? 0), 0);
  const consumed = {
    calories: Math.round(sum((m) => m.totalCalories, (m) => m.finalCalories)),
    protein: Math.round(sum((m) => m.totalProtein, (m) => m.finalProtein)),
    carbs: Math.round(sum((m) => m.totalCarbs, (m) => m.finalCarbs)),
    fat: Math.round(sum((m) => m.totalFat, (m) => m.finalFat)),
  };
  const targets = {
    calories: profile.targetCalories ?? 0,
    protein: Math.round(profile.targetProtein ?? 0),
    carbs: Math.round(profile.targetCarbs ?? 0),
    fat: Math.round(profile.targetFat ?? 0),
  };

  const sections = [
    // 0 — header
    <section key="header" className="pt-4 lg:pt-10 pb-2 flex items-center justify-between gap-3">
      <Link href="/profile" aria-label="Tu perfil" className="shrink-0 rounded-full active:scale-95 transition-transform">
        <Avatar profile={profile} size={48} />
      </Link>
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-xl sm:text-2xl font-bold text-zinc-50">
          Hola, {profile.name.trim().split(/\s+/)[0]} <Emoji emoji="👋" size="1em" />
        </h1>
        <p className="text-sm text-zinc-400 mt-0.5">{todayLabel}</p>
      </div>
      {/* Nutrition streak: always visible (even at 0); lit once today is on target */}
      {streaks ? (
        <a
          href="#rachas"
          className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 rounded-full px-3 py-1.5 shrink-0 hover:border-zinc-700"
          aria-label={`Racha de nutrición: ${formatCount(streaks.nutrition.current.count, "day")}`}
        >
          <Emoji emoji="🔥" size={18} className={streaks.nutrition.today === "done" ? "" : "grayscale opacity-60"} />
          <span className="text-sm font-bold text-zinc-50 tabular-nums">{streaks.nutrition.current.count}</span>
        </a>
      ) : (
        !streaksFailed && <div className="h-9 w-16 shrink-0 rounded-full bg-zinc-900 animate-pulse" aria-hidden />
      )}
    </section>,

    // 1 — the day: calories ring and macros together
    <section key="day" className="flex flex-col gap-3" aria-label="Tu día">
      <SectionHeader title="Tu día" action={{ href: "/profile", label: "Ver plan" }} />
      <div className="flex flex-col items-center gap-5 bg-zinc-900/60 border border-zinc-800/60 rounded-3xl px-3 pt-6 pb-3 shadow-xl">
        <CaloriesRing consumed={consumed.calories} target={targets.calories} />
        <div className="flex w-full gap-2">
          <MacroCard label="Proteína" consumed={consumed.protein} target={targets.protein} accentColor="#60a5fa" /* blue-400 */ />
          <MacroCard label="Carbos" consumed={consumed.carbs} target={targets.carbs} accentColor="#fbbf24" /* amber-400 */ />
          <MacroCard label="Grasa" consumed={consumed.fat} target={targets.fat} accentColor="#fb7185" /* rose-400 */ />
        </div>
      </div>
    </section>,

    // 3 — today's meals
    <section key="meals" className="flex flex-col gap-3" aria-label="Comidas de hoy">
      <SectionHeader title="Comidas de hoy" action={meals.length > 0 ? { href: "/meals", label: "Registrar" } : undefined} />
      <div className="flex flex-col gap-2">
        {meals.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl bg-zinc-900/60 border border-zinc-800/60 px-4 py-5 text-center">
            <Emoji emoji="🍽️" size={40} />
            <p className="text-sm text-zinc-500">Aún no registras comidas hoy</p>
            <Link
              href="/meals"
              className="mt-1 rounded-2xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-zinc-950 hover:bg-emerald-400 active:scale-[0.98] transition-all"
            >
              Registrar comida
            </Link>
          </div>
        ) : (
          [...meals].sort((a, b) => (a.time ?? "").localeCompare(b.time ?? "")).map((meal) => {
            const info = mealTypeInfo(meal.mealType);
            const foods = parseFoods(meal.wasCorrected ? meal.correctedFoods : meal.detectedFoods);
            const detail = [shortTime(meal.time), foods.map((f) => f.name).join(", ")]
              .filter(Boolean)
              .join(" · ");
            return (
              <MealRow
                key={meal.id}
                href={`/meals/${meal.id}`}
                emoji={info.emoji}
                label={info.label}
                detail={detail}
                calories={Math.round(meal.finalCalories ?? meal.totalCalories ?? 0)}
              />
            );
          })
        )}
      </div>
    </section>,

    // 4 — workout section
    <section key="workout" className="flex flex-col gap-3" aria-label="Entreno de hoy">
      <SectionHeader title="Entreno de hoy" action={{ href: "/workouts", label: "Ver Gym" }} />
      <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-3xl px-4 py-4 flex flex-col gap-3">
      {workouts.length > 0 ? (
        <div className="flex flex-col gap-3">
          {workouts.map((w) => (
            <Link
              key={w.id}
              href={`/workouts/${w.id}`}
              className="flex items-center gap-3 rounded-2xl -mx-2 px-2 py-1 hover:bg-zinc-800/40 active:bg-zinc-800/60 transition-colors"
            >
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
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-semibold text-zinc-200 truncate">
                  {workoutTitle(workoutGroups(w))}
                </span>
                {w.duration ? (
                  <span className="text-xs text-zinc-500">{formatDuration(w.duration)}</span>
                ) : null}
              </div>
            </Link>
          ))}
          <Link
            href="/workouts/new"
            className="text-sm font-semibold text-emerald-400 hover:text-emerald-300 self-start"
          >
            + Registrar otro
          </Link>
        </div>
      ) : (
        <Link
          href="/workouts/new"
          className="block w-full py-3 rounded-2xl border border-zinc-700 text-center text-zinc-400 text-sm font-semibold hover:bg-zinc-800/50 active:bg-zinc-800 transition-colors"
        >
          Registrar entreno
        </Link>
      )}
      </div>
    </section>,

    // 5 — streaks section
    <section key="streaks" id="rachas" className="scroll-mt-4 flex flex-col gap-3" aria-label="Tu racha">
      <SectionHeader title="Tu racha" info={<StreakRules />} infoLabel="Cómo funcionan las rachas" />
      <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-3xl px-4 pt-4 pb-1 flex flex-col">
        {streaksFailed ? (
          <p className="pb-3 text-sm text-zinc-500">No pudimos calcular tus rachas. Recarga para intentar de nuevo.</p>
        ) : (
          <StreakSummary streaks={streaks} />
        )}
      </div>
    </section>,
  ];

  // Mobile: one column in this order. Desktop: header on top, then the day's
  // summary (left) beside what was logged (right). The column wrappers are
  // `display: contents` on mobile, so `order-*` keeps the mobile sequence.
  const ORDER: Record<string, string> = {
    header: "order-0 lg:col-span-2",
    day: "order-1",
    meals: "order-2",
    workout: "order-3",
    streaks: "order-4",
  };
  const columns = [
    ["day", "streaks"],
    ["meals", "workout"],
  ];
  const animated = (key: string) => {
    const index = sections.findIndex((section) => section.key === key);
    return (
      <motion.div
        key={key}
        custom={index}
        initial="hidden"
        animate="visible"
        variants={fadeUp}
        className={`${ORDER[key]} lg:order-none`}
      >
        {sections[index]}
      </motion.div>
    );
  };

  return (
    <div className="min-h-dvh bg-zinc-950">
      <div className="max-w-lg lg:max-w-5xl mx-auto px-4 lg:px-8 pb-8 flex flex-col gap-5 lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start lg:gap-6">
        {animated("header")}
        {/* Milestone / streak at risk (empty: takes no room) */}
        <div className="order-0 lg:col-span-2 empty:hidden">
          <StreakBanner streaks={streaks} />
        </div>
        {columns.map((keys) => (
          <div key={keys[0]} className="contents lg:flex lg:flex-col lg:gap-6">
            {keys.map(animated)}
          </div>
        ))}
      </div>
      <PasskeyPrompt />
    </div>
  );
}
