"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { fetchUserAttributes } from "aws-amplify/auth";
import "@/lib/amplify-config";
import { getMyProfile, saveMyProfile } from "@/lib/data/profile";
import { type GoalChange, goalForWeek, parseGoals, scheduleGoal } from "@/lib/streaks/goals";
import { addDays, weekStart } from "@/lib/streaks/streaks";
import { localDateString } from "@/lib/utils/date";
import { RANGES } from "@/lib/utils/number-input";
import { calculateTDEE } from "@/lib/utils/tdee";
import {
  INITIAL_DATA,
  type OnboardingData,
  type StepId,
  getNextStep,
  getPrevStep,
  getProgress,
  isStepValid,
} from "@/lib/onboarding/steps";
import type { TDEEResult } from "@/lib/types";
import NumberField from "@/components/onboarding/NumberField";
import NameStep from "@/components/onboarding/NameStep";
import ChoiceStep from "@/components/onboarding/ChoiceStep";
import ResultsScreen from "@/components/onboarding/ResultsScreen";
import { normalizeName } from "@/lib/utils/names";
import type { Sex } from "@/lib/types";
import {
  ACTIVITY_OPTIONS,
  DEFICIT_LEVEL_OPTIONS,
  GOAL_OPTIONS,
  JOB_OPTIONS,
  type Option,
  SURPLUS_LEVEL_OPTIONS,
  WORKOUT_GOAL_OPTIONS,
} from "@/components/onboarding/options";

const AUTO_ADVANCE_MS = 350;

const SEX_OPTIONS: Option<Sex>[] = [
  { value: "male", label: "Hombre", description: "", emoji: "👨" },
  { value: "female", label: "Mujer", description: "", emoji: "👩" },
  { value: "unspecified", label: "Prefiero no decirlo", description: "Usamos un promedio de ambos", emoji: "🙂" },
];

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? "";
}

function getCopy(
  step: StepId,
  data: OnboardingData,
  editing: boolean,
): { title: string; helper: string } {
  switch (step) {
    case "name":
      return { title: "¿Cómo te llamas?", helper: "Así te saludaremos en la app." };
    case "sex":
      return {
        title: `Encantado, ${firstName(data.name)} 👋\n¿Qué sexo usamos para tu cálculo?`,
        helper:
          "Solo sirve para estimar tu metabolismo. Si sigues una terapia hormonal, elige el que corresponda a tus hormonas actuales.",
      };
    case "age":
      return { title: "¿Cuántos años tienes?", helper: "La edad influye en cuántas calorías quemas." };
    case "height":
      return { title: "¿Cuánto mides?", helper: "Puedes ajustarlo con los botones + y −." };
    case "weight":
      return { title: "¿Cuánto pesas?", helper: "Casi listo, solo faltan tus hábitos. 💪" };
    case "activity":
      return {
        title: "¿Cuánto entrenas?",
        helper: "Solo ejercicio y deporte, sin contar tu trabajo.",
      };
    case "training":
      return {
        title: "¿Cuántos días por semana quieres entrenar?",
        helper: editing
          ? "Si la cambias, aplica desde el próximo lunes."
          : "Tu racha de entreno cuenta las semanas en que lo cumples.",
      };
    case "job":
      return { title: "¿Cómo es tu trabajo?", helper: "Tu día a día también gasta energía." };
    case "goal":
      return { title: "¿Cuál es tu objetivo?", helper: "Último paso: tu plan se adapta a esto. 🎯" };
    case "level":
      return {
        title: data.goal === "deficit" ? "¿Qué tan agresivo?" : "¿A qué ritmo quieres ganar?",
        helper: "Siempre puedes cambiarlo después desde tu perfil.",
      };
  }
}

export default function OnboardingPage() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState<StepId>("name");
  const [direction, setDirection] = useState<1 | -1>(1);
  const [formData, setFormData] = useState<OnboardingData>(INITIAL_DATA);
  const [result, setResult] = useState<TDEEResult | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [email, setEmail] = useState("");
  const [attrsLoaded, setAttrsLoaded] = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [savedGoals, setSavedGoals] = useState<GoalChange[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
    },
    [],
  );

  // Prefill the name from the Cognito account (social providers supply it).
  // The name screen is always shown so the user can confirm or change it.
  useEffect(() => {
    let cancelled = false;
    fetchUserAttributes()
      .then((attrs) => {
        if (cancelled) return;
        const name = attrs.name?.trim() ?? "";
        setEmail(attrs.email ?? "");
        if (name) setFormData((prev) => ({ ...prev, name: prev.name || normalizeName(name) }));
        setAttrsLoaded(true);
      })
      .catch(() => {
        if (!cancelled) setAttrsLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // When a profile already exists (editing from /profile), prefill the form.
  // Screens render only after this attempt finishes so NumberField (which keeps
  // its own text state) starts from the prefilled values.
  useEffect(() => {
    let cancelled = false;
    getMyProfile()
      .then((p) => {
        if (cancelled) return;
        if (p) {
          const goals = parseGoals(p.workoutGoals);
          setSavedGoals(goals);
          setEditing(true);
          setFormData((prev) => ({
            ...prev,
            name: p.name || prev.name,
            age: p.age ?? "",
            sex: p.sex ?? "",
            weight: p.weight ?? "",
            height: p.height ?? "",
            activityLevel: p.activityLevel ?? "",
            jobType: p.jobType ?? "",
            goal: p.goal ?? "",
            deficitLevel: p.deficitLevel ?? "light",
            surplusLevel: p.surplusLevel ?? "light",
            // The goal the next week will have (a pending change, if any).
            workoutGoal: goalForWeek(goals, addDays(weekStart(localDateString()), 7)),
          }));
        }
        setProfileLoaded(true);
      })
      .catch(() => {
        if (!cancelled) setProfileLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleStart() {
    if (!result || saving) return;
    setSaving(true);
    setSaveError(null);
    try {
      await saveMyProfile({
        name: normalizeName(formData.name) || email.split("@")[0] || "Usuario",
        email,
        age: formData.age as number,
        sex: formData.sex as Sex,
        weight: formData.weight as number,
        height: formData.height as number,
        activityLevel: formData.activityLevel as Exclude<OnboardingData["activityLevel"], "">,
        jobType: formData.jobType as Exclude<OnboardingData["jobType"], "">,
        goal: formData.goal as Exclude<OnboardingData["goal"], "">,
        deficitLevel: formData.deficitLevel,
        surplusLevel: formData.surplusLevel,
        targetCalories: result.targetCalories,
        targetProtein: result.targetProtein,
        targetCarbs: result.targetCarbs,
        targetFat: result.targetFat,
        // New users: applies now. Editing: from next Monday.
        workoutGoals: JSON.stringify(
          scheduleGoal(savedGoals, formData.workoutGoal as number, localDateString(), !editing),
        ),
      });
      router.replace(editing ? "/profile" : "/dashboard");
    } catch {
      setSaveError("No pudimos guardar tu perfil. Revisa tu conexión e inténtalo de nuevo.");
      setSaving(false);
    }
  }

  /** Move on from `from` using `data` (which may be newer than state). */
  function advance(from: StepId, data: OnboardingData) {
    if (!isStepValid(from, data)) return;
    const next = getNextStep(from, data);
    setDirection(1);
    if (next) {
      setStep(next);
      return;
    }
    setResult(
      calculateTDEE({
        weight: data.weight as number,
        height: data.height as number,
        age: data.age as number,
        sex: data.sex as Sex,
        activityLevel: data.activityLevel as Exclude<OnboardingData["activityLevel"], "">,
        jobType: data.jobType as Exclude<OnboardingData["jobType"], "">,
        goal: data.goal as Exclude<OnboardingData["goal"], "">,
        deficitLevel: data.deficitLevel,
        surplusLevel: data.surplusLevel,
      }),
    );
    setShowResults(true);
  }

  function handleChange(updates: Partial<OnboardingData>) {
    setFormData((prev) => ({ ...prev, ...updates }));
  }

  /** Choice screens: highlight, then auto-advance after a short delay. */
  function handleChoice(updates: Partial<OnboardingData>) {
    if (advanceTimer.current) return;
    const next = { ...formData, ...updates };
    setFormData(next);
    const from = step;
    advanceTimer.current = setTimeout(() => {
      advanceTimer.current = null;
      advance(from, next);
    }, AUTO_ADVANCE_MS);
  }

  function goBack() {
    if (advanceTimer.current) {
      clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
    if (showResults) {
      setDirection(-1);
      setShowResults(false);
      return;
    }
    const prev = getPrevStep(step, formData);
    if (prev) {
      setDirection(-1);
      setStep(prev);
    } else if (editing) {
      router.push("/profile");
    }
  }

  const ready = attrsLoaded && profileLoaded;
  const canProceed = isStepValid(step, formData);
  const canGoBack = showResults || getPrevStep(step, formData) !== null || editing;
  const progress = getProgress(showResults ? null : step, formData);
  const copy = getCopy(step, formData, editing);

  const variants = reduceMotion
    ? {
        enter: { opacity: 0 },
        center: { opacity: 1 },
        exit: { opacity: 0 },
      }
    : {
        enter: (dir: number) => ({ x: dir > 0 ? "40%" : "-40%", opacity: 0 }),
        center: { x: 0, opacity: 1 },
        exit: (dir: number) => ({ x: dir > 0 ? "-40%" : "40%", opacity: 0 }),
      };

  function renderInput() {
    const submit = () => advance(step, formData);
    switch (step) {
      case "name":
        return (
          <NameStep
            value={formData.name}
            onChange={(name) => handleChange({ name })}
            onEnter={submit}
          />
        );
      case "sex":
        return (
          <ChoiceStep
            grid
            options={SEX_OPTIONS}
            value={formData.sex}
            onSelect={(sex) => handleChoice({ sex })}
          />
        );
      case "age":
        return (
          <NumberField
            variant="big"
            autoFocus
            onEnter={submit}
            label="Edad"
            unit="años"
            value={formData.age}
            onChange={(age) => handleChange({ age })}
            placeholder="25"
            range={RANGES.age}
            hint="Ingresa una edad entre 14 y 100"
          />
        );
      case "height":
        return (
          <NumberField
            variant="big"
            autoFocus
            onEnter={submit}
            label="Estatura"
            unit="cm"
            value={formData.height}
            onChange={(height) => handleChange({ height })}
            placeholder="170"
            range={RANGES.height}
            hint="Ingresa una estatura entre 100 y 250 cm"
          />
        );
      case "weight":
        return (
          <NumberField
            variant="big"
            autoFocus
            onEnter={submit}
            label="Peso"
            unit="kg"
            value={formData.weight}
            onChange={(weight) => handleChange({ weight })}
            placeholder="70"
            range={RANGES.weight}
            decimal
            step={0.5}
            hint="Ingresa un peso entre 30 y 300 kg"
          />
        );
      case "activity":
        return (
          <ChoiceStep
            options={ACTIVITY_OPTIONS}
            value={formData.activityLevel}
            onSelect={(activityLevel) => handleChoice({ activityLevel })}
          />
        );
      case "training":
        return (
          <ChoiceStep
            options={WORKOUT_GOAL_OPTIONS}
            value={formData.workoutGoal === "" ? "" : (String(formData.workoutGoal) as "1")}
            onSelect={(goal) => handleChoice({ workoutGoal: Number(goal) })}
          />
        );
      case "job":
        return (
          <ChoiceStep
            options={JOB_OPTIONS}
            value={formData.jobType}
            onSelect={(jobType) => handleChoice({ jobType })}
          />
        );
      case "goal":
        return (
          <ChoiceStep
            options={GOAL_OPTIONS}
            value={formData.goal}
            onSelect={(goal) => handleChoice({ goal })}
          />
        );
      case "level":
        return formData.goal === "deficit" ? (
          <ChoiceStep
            options={DEFICIT_LEVEL_OPTIONS}
            value={formData.deficitLevel}
            onSelect={(deficitLevel) => handleChoice({ deficitLevel })}
          />
        ) : (
          <ChoiceStep
            options={SURPLUS_LEVEL_OPTIONS}
            value={formData.surplusLevel}
            onSelect={(surplusLevel) => handleChoice({ surplusLevel })}
          />
        );
    }
  }

  return (
    <div className="fixed inset-0 h-dvh bg-zinc-950 flex flex-col">
      {/* Top bar: back chevron + progress */}
      <div className="shrink-0 flex items-center gap-3 px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-4">
        <button
          type="button"
          aria-label="Volver"
          onClick={goBack}
          disabled={!canGoBack}
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-zinc-300 active:bg-zinc-800 transition-colors ${
            canGoBack ? "" : "invisible"
          }`}
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <div
          className="h-3.5 flex-1 overflow-hidden rounded-full bg-zinc-800"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
        >
          <motion.div
            className="h-full rounded-full bg-emerald-500"
            initial={false}
            animate={{ width: `${Math.max(progress, 0.04) * 100}%` }}
            transition={
              reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 20 }
            }
          />
        </div>
        <div className="w-2 shrink-0" />
      </div>

      {/* Screen content */}
      <div className="flex-1 min-h-0 relative overflow-hidden">
        {ready && (
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={showResults ? "results" : step}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: "tween", duration: reduceMotion ? 0.1 : 0.25, ease: "easeInOut" }}
              className="absolute inset-0 px-6 py-2 overflow-y-auto overscroll-contain"
            >
              {showResults && result ? (
                <>
                  <div className="flex flex-col items-center gap-1 pb-2">
                    <span className="text-4xl">🎯</span>
                    <h1 className="text-xl font-bold text-white">Tu plan está listo</h1>
                  </div>
                  <ResultsScreen
                    result={result}
                    onStart={handleStart}
                    saving={saving}
                    error={saveError}
                  />
                </>
              ) : (
                <div className="flex flex-col gap-6 pt-2">
                  <div>
                    <h1 className="mb-2 whitespace-pre-line text-3xl font-bold leading-tight text-white">
                      {copy.title}
                    </h1>
                    <p className="text-sm text-zinc-400">{copy.helper}</p>
                  </div>
                  {renderInput()}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Continue button (results screen has its own CTA) */}
      {!showResults && (
        <div className="shrink-0 px-6 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => advance(step, formData)}
            disabled={!ready || !canProceed}
            className="w-full rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 disabled:bg-zinc-800 disabled:text-zinc-600 text-white font-bold text-base py-4 transition-colors shadow-sm"
          >
            Continuar
          </button>
        </div>
      )}
    </div>
  );
}
