"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { calculateTDEE } from "@/lib/utils/tdee";
import type { TDEEResult } from "@/lib/types";
import Step1BasicInfo from "@/components/onboarding/Step1BasicInfo";
import Step2PhysicalData from "@/components/onboarding/Step2PhysicalData";
import Step3Activity from "@/components/onboarding/Step3Activity";
import Step4Goal from "@/components/onboarding/Step4Goal";
import ResultsScreen from "@/components/onboarding/ResultsScreen";

const TOTAL_STEPS = 4;

interface FormData {
  name: string;
  age: number | "";
  sex: "male" | "female" | "";
  weight: number | "";
  height: number | "";
  activityLevel: "" | "sedentary" | "light" | "moderate" | "active" | "very_active";
  jobType: "" | "office" | "mixed" | "physical";
  goal: "" | "deficit" | "maintenance" | "surplus";
  deficitLevel: "light" | "moderate";
  surplusLevel: "light" | "moderate";
}

const INITIAL_DATA: FormData = {
  name: "",
  age: "",
  sex: "",
  weight: "",
  height: "",
  activityLevel: "",
  jobType: "",
  goal: "",
  deficitLevel: "light",
  surplusLevel: "light",
};

function isStepComplete(step: number, data: FormData): boolean {
  switch (step) {
    case 1:
      return data.name.trim().length > 0 && data.age !== "" && data.sex !== "";
    case 2:
      return data.weight !== "" && data.height !== "";
    case 3:
      return data.activityLevel !== "" && data.jobType !== "";
    case 4:
      return data.goal !== "";
    default:
      return false;
  }
}

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [formData, setFormData] = useState<FormData>(INITIAL_DATA);
  const [result, setResult] = useState<TDEEResult | null>(null);
  const [showResults, setShowResults] = useState(false);

  function handleChange(updates: Partial<FormData>) {
    setFormData((prev) => ({ ...prev, ...updates }));
  }

  function goNext() {
    if (step < TOTAL_STEPS) {
      setDirection(1);
      setStep((s) => s + 1);
    } else {
      // Step 4 complete — calculate TDEE
      const tdeeInput = {
        weight: formData.weight as number,
        height: formData.height as number,
        age: formData.age as number,
        sex: formData.sex as "male" | "female",
        activityLevel: formData.activityLevel as Exclude<FormData["activityLevel"], "">,
        jobType: formData.jobType as Exclude<FormData["jobType"], "">,
        goal: formData.goal as Exclude<FormData["goal"], "">,
        deficitLevel: formData.deficitLevel,
        surplusLevel: formData.surplusLevel,
      };
      const calculated = calculateTDEE(tdeeInput);
      setResult(calculated);
      setDirection(1);
      setShowResults(true);
    }
  }

  function goBack() {
    if (showResults) {
      setShowResults(false);
      return;
    }
    if (step > 1) {
      setDirection(-1);
      setStep((s) => s - 1);
    }
  }

  const canProceed = isStepComplete(step, formData);

  const variants = {
    enter: (dir: number) => ({
      x: dir > 0 ? "100%" : "-100%",
      opacity: 0,
    }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({
      x: dir > 0 ? "-100%" : "100%",
      opacity: 0,
    }),
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      {/* Progress bar */}
      {!showResults && (
        <div className="px-6 pt-12 pb-6">
          <div className="flex items-center gap-2 justify-center mb-2">
            {Array.from({ length: TOTAL_STEPS }).map((_, i) => {
              const done = i + 1 < step;
              const active = i + 1 === step;
              return (
                <div
                  key={i}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    active
                      ? "w-8 bg-emerald-500"
                      : done
                      ? "w-5 bg-emerald-500/60"
                      : "w-5 bg-zinc-800"
                  }`}
                />
              );
            })}
          </div>
          <p className="text-center text-xs text-zinc-600">
            Paso {step} de {TOTAL_STEPS}
          </p>
        </div>
      )}

      {/* Results header spacing */}
      {showResults && (
        <div className="px-6 pt-12 pb-2">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center gap-1"
          >
            <span className="text-4xl">🎯</span>
            <h1 className="text-xl font-bold text-white">Tu plan está listo</h1>
          </motion.div>
        </div>
      )}

      {/* Step content */}
      <div className="flex-1 relative overflow-hidden px-6">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={showResults ? "results" : step}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "tween", duration: 0.28, ease: "easeInOut" }}
            className="absolute inset-0 px-6 py-2 overflow-y-auto"
          >
            {showResults && result ? (
              <ResultsScreen
                result={result}
                onStart={() => router.push("/dashboard")}
              />
            ) : step === 1 ? (
              <Step1BasicInfo
                data={{
                  name: formData.name,
                  age: formData.age,
                  sex: formData.sex,
                }}
                onChange={handleChange}
              />
            ) : step === 2 ? (
              <Step2PhysicalData
                data={{ weight: formData.weight, height: formData.height }}
                onChange={handleChange}
              />
            ) : step === 3 ? (
              <Step3Activity
                data={{
                  activityLevel: formData.activityLevel,
                  jobType: formData.jobType,
                }}
                onChange={handleChange}
              />
            ) : (
              <Step4Goal
                data={{
                  goal: formData.goal,
                  deficitLevel: formData.deficitLevel,
                  surplusLevel: formData.surplusLevel,
                }}
                onChange={handleChange}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation buttons */}
      {!showResults && (
        <div className="px-6 pb-10 pt-4 flex gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={goBack}
              className="flex-1 rounded-2xl border border-zinc-800/60 bg-zinc-900 text-zinc-300 font-semibold text-base py-4 active:bg-zinc-800 transition-colors shadow-sm"
            >
              Atrás
            </button>
          ) : (
            <div className="flex-1" />
          )}
          <button
            type="button"
            onClick={goNext}
            disabled={!canProceed}
            className="flex-[2] rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 disabled:bg-zinc-800 disabled:text-zinc-600 text-white font-bold text-base py-4 transition-colors shadow-sm"
          >
            {step === TOTAL_STEPS ? "Calcular" : "Siguiente"}
          </button>
        </div>
      )}
    </div>
  );
}
