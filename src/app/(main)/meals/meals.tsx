"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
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

  const [dragging, setDragging] = useState(false);
  // dragenter/dragleave also fire for child elements: count them to know when
  // the pointer really left the page.
  const dragDepth = useRef(0);

  // Opens the native picker: camera or photo library on iOS/Android, a file
  // dialog on desktop.
  function handleCapture() {
    setError(null);
    fileInput.current?.click();
  }

  async function acceptFile(file: File) {
    if (processing) return;
    if (!file.type.startsWith("image/")) {
      setError("Ese archivo no es una imagen. Elige una foto de tu plato.");
      return;
    }
    setError(null);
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

  function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow picking the same photo again
    if (file) void acceptFile(file);
  }

  // Desktop: drag a photo anywhere on the page.
  const dropHandlers = {
    onDragEnter(event: React.DragEvent) {
      if (!event.dataTransfer.types.includes("Files")) return;
      event.preventDefault();
      dragDepth.current += 1;
      setDragging(true);
    },
    onDragOver(event: React.DragEvent) {
      if (event.dataTransfer.types.includes("Files")) event.preventDefault();
    },
    onDragLeave() {
      dragDepth.current = Math.max(0, dragDepth.current - 1);
      if (dragDepth.current === 0) setDragging(false);
    },
    onDrop(event: React.DragEvent) {
      event.preventDefault();
      dragDepth.current = 0;
      setDragging(false);
      const file = event.dataTransfer.files?.[0];
      if (file) void acceptFile(file);
    },
  };

  // Desktop: paste a copied image (Ctrl/⌘ + V).
  const acceptFileRef = useRef(acceptFile);
  useEffect(() => {
    acceptFileRef.current = acceptFile;
  });
  useEffect(() => {
    function onPaste(event: ClipboardEvent) {
      const file = Array.from(event.clipboardData?.files ?? []).find((f) => f.type.startsWith("image/"));
      if (!file) return;
      event.preventDefault();
      void acceptFileRef.current(file);
    }
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);

  function handleManual() {
    setMealDraft({ mealType: selectedMealType });
    router.push("/meals/result");
  }

  const corner = "absolute w-7 h-7 border-emerald-500/70 pointer-events-none transition-colors";

  return (
    <div
      className="min-h-dvh bg-zinc-950 flex flex-col mx-auto w-full max-w-lg lg:max-w-3xl"
      {...dropHandlers}
    >
      {/* Header */}
      <div className="pt-14 lg:pt-10 pb-4 px-5">
        <h1 className="text-zinc-100 text-xl lg:text-2xl font-bold">Registrar comida</h1>
        <p className="text-zinc-500 text-sm mt-0.5">
          <span className="pointer-fine:hidden">Toma una foto para analizar tu plato</span>
          <span className="hidden pointer-fine:inline">
            Sube una foto de tu plato y la IA calcula sus calorías y macros
          </span>
        </p>
      </div>

      <div className="flex-1 px-5 flex flex-col gap-5 lg:order-2 lg:pb-12">
        {/* Viewfinder (touch) / drop zone (mouse): both open the picker. */}
        <motion.button
          type="button"
          onClick={handleCapture}
          disabled={processing}
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className={[
            "group relative w-full rounded-3xl border overflow-hidden aspect-[4/3] lg:aspect-[16/9] transition-colors duration-200",
            "pointer-fine:border-2 pointer-fine:border-dashed pointer-fine:cursor-pointer",
            dragging
              ? "border-emerald-400 bg-emerald-500/10"
              : "border-zinc-800/60 bg-zinc-900/40 pointer-fine:border-zinc-700 pointer-fine:hover:border-emerald-500/60 pointer-fine:hover:bg-zinc-900/70",
          ].join(" ")}
          aria-label="Elegir foto de tu comida"
        >
          {/* Viewfinder corners (touch only) */}
          <span className={`${corner} top-4 left-4 border-t-2 border-l-2 rounded-tl-lg pointer-fine:hidden`} />
          <span className={`${corner} top-4 right-4 border-t-2 border-r-2 rounded-tr-lg pointer-fine:hidden`} />
          <span className={`${corner} bottom-4 left-4 border-b-2 border-l-2 rounded-bl-lg pointer-fine:hidden`} />
          <span className={`${corner} bottom-4 right-4 border-b-2 border-r-2 rounded-br-lg pointer-fine:hidden`} />

          <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center select-none">
            {processing ? (
              <>
                <span className="h-10 w-10 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
                <span className="text-zinc-400 text-sm font-medium">Preparando foto…</span>
              </>
            ) : (
              <>
                {/* Touch: camera */}
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-zinc-600 pointer-fine:hidden">
                  <path
                d="M9 3H15L17 6H21C21.552 6 22 6.448 22 7V19C22 19.552 21.552 20 21 20H3C2.448 20 2 19.552 2 19V7C2 6.448 2.448 6 3 6H7L9 3Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="13" r="3.5" stroke="currentColor" strokeWidth="1.5" />
                </svg>
                <span className="text-zinc-600 text-sm font-medium pointer-fine:hidden">Que se vea todo el plato</span>

                {/* Mouse: upload */}
                <span
                  className={[
                    "hidden pointer-fine:flex h-14 w-14 items-center justify-center rounded-2xl transition-colors",
                    dragging ? "bg-emerald-500 text-zinc-950" : "bg-zinc-800 text-emerald-400 group-hover:bg-emerald-500/15",
                  ].join(" ")}
                >
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M12 16V4M12 4L7 9M12 4L17 9" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M4 15V18C4 19.105 4.895 20 6 20H18C19.105 20 20 19.105 20 18V15" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                  </svg>
                </span>
                <span className="hidden pointer-fine:flex flex-col gap-1">
                  <span className="text-zinc-100 text-base font-semibold">
                    {dragging ? "Suelta la foto aquí" : "Arrastra una foto de tu plato"}
                  </span>
                  <span className="text-zinc-500 text-sm">
                    o <span className="text-emerald-400 font-medium">haz clic para elegirla</span> · también puedes pegarla
                  </span>
                </span>
              </>
            )}
          </span>
        </motion.button>

        <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={handleFile} />

        {/* Capture button (touch only) + manual entry */}
        <div className="flex flex-col items-center gap-4">
          <motion.button
            type="button"
            onClick={handleCapture}
            disabled={processing}
            whileTap={{ scale: 0.92 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            className="pointer-fine:hidden w-20 h-20 rounded-full bg-emerald-500 shadow-xl shadow-emerald-500/40 flex items-center justify-center active:bg-emerald-400 transition-colors duration-150"
            aria-label="Tomar foto"
          >
            <span className="w-16 h-16 rounded-full border-2 border-white/30 flex items-center justify-center">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" className="text-white" aria-hidden="true">
                <path
                d="M9 3H15L17 6H21C21.552 6 22 6.448 22 7V19C22 19.552 21.552 20 21 20H3C2.448 20 2 19.552 2 19V7C2 6.448 2.448 6 3 6H7L9 3Z"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="13" r="3.5" stroke="currentColor" strokeWidth="1.75" />
              </svg>
            </span>
          </motion.button>

          <p className="text-zinc-100 font-semibold text-base pointer-fine:hidden">Tomar foto</p>

          {error && (
            <p className="text-sm text-red-400 text-center" role="alert">
              {error}
            </p>
          )}

          {/* Manual entry fallback */}
          <button
            type="button"
            onClick={handleManual}
            disabled={processing}
            className="text-zinc-500 text-sm underline underline-offset-4 hover:text-zinc-300 active:text-zinc-300 transition-colors duration-150"
          >
            O registrar sin foto
          </button>

          <p className="max-w-xs text-center text-xs leading-relaxed text-zinc-600">
            Las fotos se analizan con la IA de Google; evita que salgan personas o documentos.{" "}
            <Link href="/privacidad" className="text-zinc-400 underline underline-offset-2 hover:text-zinc-200">
              Privacidad
            </Link>
          </p>
        </div>
      </div>

      {/* Meal type selector: at the bottom on mobile (thumb reach), under the title on desktop */}
      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.1, ease: "easeOut" }}
        className="mt-auto px-5 pb-32 pt-5 border-t border-zinc-800/60 lg:order-1 lg:mt-0 lg:pt-1 lg:pb-5 lg:border-0"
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
