"use client";

import { MealWhen, type MealWhenValue } from "@/components/meals/MealWhen";
import { localDateString } from "@/lib/utils/date";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import type { DetectedFood, MealType } from "@/lib/types";
import {
  MealFoods,
  MealHeader,
  Spinner,
  mealLayout,
  primaryButton,
  secondaryButton,
} from "@/components/meals/MealFoods";
import { MealTypeSelector } from "@/components/meals/MealTypeSelector";
import { clearMealDraft, getMealDraft } from "@/lib/meals/draft";
import {
  AiDailyLimitError,
  AnalysisRateLimitedError,
  DAILY_AI_LIMIT,
  type MealAnalysisResult,
  analyzeMealPhoto,
  saveMeal,
} from "@/lib/data/meals";

type Phase = "analyzing" | "ready" | "notFood" | "busy" | "limit" | "error";

function MessageCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-zinc-800/60 bg-zinc-900/60 p-5">
      <div className="flex flex-col gap-1">
        <p className="text-base font-bold text-zinc-100">{title}</p>
        <p className="text-sm leading-relaxed text-zinc-400">{description}</p>
      </div>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}

export default function MealResultPage() {
  const router = useRouter();
  // Rendered only on the client (behind AuthGuard), so reading the in-memory draft is safe.
  const [draft] = useState(getMealDraft);
  const photo = draft?.photo;

  const [mealType, setMealType] = useState<MealType>(draft?.mealType ?? "lunch");
  const [phase, setPhase] = useState<Phase>(photo ? "analyzing" : "ready");
  const [aiFoods, setAiFoods] = useState<DetectedFood[]>([]);
  const [foods, setFoods] = useState<DetectedFood[]>(draft?.foods ?? []);
  // Manual entry (no photo, or the AI could not help) starts with "add food" open.
  const [startAdding, setStartAdding] = useState(!photo && !draft?.foods?.length);
  const [saving, setSaving] = useState(false);
  const [when, setWhen] = useState<MealWhenValue>(() => ({ date: localDateString(), time: null }));
  const [saveError, setSaveError] = useState<string | null>(null);
  const started = useRef(false);

  // Only stable state setters inside, so it never changes and the effect runs once.
  const applyAnalysis = useCallback((promise: Promise<MealAnalysisResult>) => {
    promise
      .then((result) => {
        if (!result.isFood) {
          setPhase("notFood");
          return;
        }
        setAiFoods(result.foods);
        setFoods(result.foods);
        setPhase("ready");
      })
      .catch((error) =>
        setPhase(
          error instanceof AiDailyLimitError
            ? "limit"
            : error instanceof AnalysisRateLimitedError
              ? "busy"
              : "error",
        ),
      );
  }, []);

  function retryAnalysis() {
    if (!photo) return;
    setPhase("analyzing");
    applyAnalysis(analyzeMealPhoto(photo));
  }

  useEffect(() => {
    if (!draft) {
      router.replace("/meals");
      return;
    }
    // Guard against React Strict Mode's double effect: one Gemini call per photo.
    if (started.current || !draft.photo) return;
    started.current = true;
    applyAnalysis(analyzeMealPhoto(draft.photo));
  }, [draft, router, applyAnalysis]);

  if (!draft) return null;

  const fromAi = aiFoods.length > 0;

  function leave(to: "/meals" | "/dashboard") {
    clearMealDraft();
    router.replace(to);
  }

  function addManually() {
    setStartAdding(true);
    setPhase("ready");
  }

  async function handleSave() {
    setSaving(true);
    setSaveError(null);
    try {
      await saveMeal({ mealType, photo, aiFoods, foods, when });
      leave("/dashboard");
    } catch {
      setSaveError("No pudimos guardar la comida. Revisa tu conexión e intenta de nuevo.");
      setSaving(false);
    }
  }

  const photoBlock = photo && (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="relative overflow-hidden rounded-3xl border border-zinc-800/60 bg-zinc-900 aspect-[16/10] lg:aspect-[4/3]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- local object URL */}
      <img src={photo.previewUrl} alt="Foto de tu comida" className="h-full w-full object-cover" />
      {phase === "analyzing" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-zinc-950/60 backdrop-blur-[2px]">
          <Spinner className="h-8 w-8 text-emerald-400" />
          <p className="text-sm font-semibold text-zinc-100">Analizando tu plato con IA…</p>
        </div>
      )}
    </motion.div>
  );

  return (
    <div className={mealLayout.page}>
      <MealHeader
        title={photo ? "Análisis de comida" : draft.foods?.length ? "Registrar de nuevo" : "Registrar sin foto"}
        subtitle={
          photo
            ? "Revisa y confirma los alimentos"
            : draft.foods?.length
              ? "Ajusta lo que cambió y guarda"
              : "Agrega lo que comiste"
        }
        onBack={() => leave("/meals")}
      />

      <div className={mealLayout.grid}>
        <div className={mealLayout.column}>
          {photoBlock}
          <MealTypeSelector selected={mealType} onChange={setMealType} />
          <MealWhen value={when} onChange={setWhen} disabled={saving} />
        </div>

        <div className={mealLayout.column}>
          {phase === "analyzing" && (
            <div className="flex flex-col gap-2 animate-pulse" aria-hidden>
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-[68px] rounded-2xl bg-zinc-900/60" />
              ))}
            </div>
          )}

          {phase === "notFood" && (
            <MessageCard
              title="No encontramos comida en la foto"
              description="Prueba con otra foto donde se vea bien el plato, o agrega los alimentos tú mismo."
            >
              <button type="button" className={primaryButton} onClick={() => leave("/meals")}>
                Tomar otra foto
              </button>
              <button type="button" className={secondaryButton} onClick={addManually}>
                Agregar manualmente
              </button>
            </MessageCard>
          )}

          {phase === "busy" && (
            <MessageCard
              title="La IA está saturada en este momento"
              description="Recibimos muchas fotos a la vez. Intenta de nuevo en unos minutos o agrega los alimentos tú mismo."
            >
              <button type="button" className={primaryButton} onClick={retryAnalysis}>
                Reintentar
              </button>
              <button type="button" className={secondaryButton} onClick={addManually}>
                Agregar manualmente
              </button>
            </MessageCard>
          )}

          {phase === "limit" && (
            <MessageCard
              title="Llegaste al límite de hoy"
              description={`Usaste tus ${DAILY_AI_LIMIT} análisis con IA de hoy. Mañana se renuevan; mientras tanto puedes agregar los alimentos desde tus productos, tus frecuentes o a mano.`}
            >
              <button type="button" className={primaryButton} onClick={addManually}>
                Agregar alimentos
              </button>
            </MessageCard>
          )}

          {phase === "error" && (
            <MessageCard
              title="No pudimos analizar la foto"
              description="Puede ser un problema de conexión. Intenta de nuevo o agrega los alimentos tú mismo."
            >
              <button type="button" className={primaryButton} onClick={retryAnalysis}>
                Reintentar
              </button>
              <button type="button" className={secondaryButton} onClick={addManually}>
                Agregar manualmente
              </button>
            </MessageCard>
          )}

          {phase === "ready" && (
            <>
              <MealFoods
                foods={foods}
                onChange={setFoods}
                title={fromAi ? "Alimentos detectados" : "Alimentos"}
                hint={fromAi ? "Es una estimación con IA. Toca un alimento para ajustar la porción." : undefined}
                startAdding={startAdding}
              />

              {saveError && (
                <p className="text-sm text-red-400" role="alert">
                  {saveError}
                </p>
              )}

              <button
                type="button"
                onClick={handleSave}
                disabled={foods.length === 0 || saving}
                className={primaryButton}
              >
                {saving && <Spinner />}
                {saving ? "Guardando…" : "Guardar comida"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
