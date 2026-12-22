"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { MealType } from "@/lib/types";
import { MealTypeSelector } from "@/components/meals/MealTypeSelector";
import { preparePhoto } from "@/lib/meals/image";
import { setMealDraft } from "@/lib/meals/draft";

// Determine default meal type based on current hour
function getDefaultMealType(): MealType {
  const hour = new Date().getHours();
  if (hour < 10) return "breakfast";
  if (hour < 15) return "lunch";
  if (hour < 17) return "snack";
  return "dinner";
}

export default function MealsPage() {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  // Rendered only on the client (behind AuthGuard), so the local hour is safe here.
  const [selectedMealType, setSelectedMealType] = useState<MealType>(getDefaultMealType);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Opens the native picker: camera or photo library on iOS/Android.
  function handleCapture() {
    setError(null);
    fileInput.current?.click();
  }

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow picking the same photo again
    if (!file) return;
    setProcessing(true);
    try {
      const photo = await preparePhoto(file);
      setMealDraft({ mealType: selectedMealType, photo });
      router.push("/meals/result");
    } catch {
      setError("No pudimos leer esa foto. Intenta con otra.");
      setProcessing(false);
    }
  }

  function handleManual() {
    setMealDraft({ mealType: selectedMealType });
    router.push("/meals/result");
  }

  return (
    <div className="min-h-dvh bg-zinc-950 flex flex-col">
      {/* Header */}
      <div className="pt-14 pb-4 px-5">
        <h1 className="text-zinc-100 text-xl font-bold">Registrar comida</h1>
        <p className="text-zinc-500 text-sm mt-0.5">
          Toma una foto para analizar tu plato
        </p>
      </div>

      {/* Viewfinder area */}
      <div className="flex-1 px-5 flex flex-col gap-5">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="relative rounded-3xl bg-zinc-900/40 border border-zinc-800/60 overflow-hidden"
          style={{ aspectRatio: "4/3" }}
        >
          {/* Corner marks — top-left */}
          <span className="absolute top-4 left-4 w-7 h-7 border-t-2 border-l-2 border-emerald-500/70 rounded-tl-lg pointer-events-none" />
          {/* Corner marks — top-right */}
          <span className="absolute top-4 right-4 w-7 h-7 border-t-2 border-r-2 border-emerald-500/70 rounded-tr-lg pointer-events-none" />
          {/* Corner marks — bottom-left */}
          <span className="absolute bottom-4 left-4 w-7 h-7 border-b-2 border-l-2 border-emerald-500/70 rounded-bl-lg pointer-events-none" />
          {/* Corner marks — bottom-right */}
          <span className="absolute bottom-4 right-4 w-7 h-7 border-b-2 border-r-2 border-emerald-500/70 rounded-br-lg pointer-events-none" />

          {/* Placeholder prompt */}
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 pointer-events-none select-none">
            {processing && (
              <div className="h-10 w-10 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
            )}
            {/* Camera icon */}
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="text-zinc-600"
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
            <p className="text-zinc-600 text-sm font-medium">
              {processing ? "Preparando foto…" : "Que se vea todo el plato"}
            </p>
          </div>
        </motion.div>

        {/* Capture button + manual entry link */}
        <div className="flex flex-col items-center gap-4">
          {/* iOS-style circular capture button */}
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFile}
          />
          <motion.button
            type="button"
            onClick={handleCapture}
            disabled={processing}
            whileTap={{ scale: 0.92 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            className="w-20 h-20 rounded-full bg-emerald-500 shadow-xl shadow-emerald-500/40 flex items-center justify-center active:bg-emerald-400 transition-colors duration-150"
            aria-label="Tomar foto"
          >
            {/* Inner ring */}
            <span className="w-16 h-16 rounded-full border-2 border-white/30 flex items-center justify-center">
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M9 3H15L17 6H21C21.552 6 22 6.448 22 7V19C22 19.552 21.552 20 21 20H3C2.448 20 2 19.552 2 19V7C2 6.448 2.448 6 3 6H7L9 3Z"
                  stroke="white"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="12" cy="13" r="3.5" stroke="white" strokeWidth="1.75" />
              </svg>
            </span>
          </motion.button>

          <p className="text-zinc-100 font-semibold text-base">Tomar foto</p>

          {error && (
            <p className="text-sm text-red-400" role="alert">
              {error}
            </p>
          )}

          {/* Manual entry fallback */}
          <button
            type="button"
            onClick={handleManual}
            disabled={processing}
            className="text-zinc-500 text-sm underline underline-offset-4 active:text-zinc-300 transition-colors duration-150"
          >
            O registrar sin foto
          </button>
        </div>
      </div>

      {/* Bottom sheet — meal type selector */}
      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.1, ease: "easeOut" }}
        className="mt-auto px-5 pb-32 pt-5 border-t border-zinc-800/60"
      >
        <p className="text-zinc-500 text-xs font-medium mb-3 uppercase tracking-wider">
          Tipo de comida
        </p>
        <MealTypeSelector
          selected={selectedMealType}
          onChange={setSelectedMealType}
        />
      </motion.div>
    </div>
  );
}
