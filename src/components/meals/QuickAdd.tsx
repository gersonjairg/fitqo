"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { DetectedFood } from "@/lib/types";
import { sumFoods } from "@/lib/meals/foods";
import { AnalysisRateLimitedError, estimateFoods, getFrequentFoods } from "@/lib/data/meals";
import { type Product, listProducts, readNutritionLabel, saveProduct } from "@/lib/data/products";
import { preparePhoto } from "@/lib/meals/image";
import { type ProductInfo, matchProducts, parseAmount } from "@/lib/meals/products";
import { AmountPicker, ProductFields, isValidProduct, servingSummary } from "./ProductPicker";

const MAX_DESCRIPTION = 300;

type Estimate =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; foods: DetectedFood[] }
  | { status: "failed"; message: string };

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function FoodLine({ food }: { food: DetectedFood }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="block truncate text-sm font-semibold text-zinc-100">{food.name}</span>
      <span className="block text-xs text-zinc-500">
        {food.grams} g · {food.calories} kcal · P {food.protein} · C {food.carbs} · G {food.fat}
      </span>
    </span>
  );
}

/**
 * The fast ways to add a food without knowing its calories: describe it and
 * let the AI estimate it, or pick one of the user's frequent foods. Typing the
 * numbers by hand is the last option (onManual).
 */
export function QuickAdd({
  onAdd,
  onManual,
  onClose,
}: {
  onAdd: (foods: DetectedFood[]) => void;
  onManual: () => void;
  onClose: () => void;
}) {
  const [description, setDescription] = useState("");
  const [estimate, setEstimate] = useState<Estimate>({ status: "idle" });
  const [frequent, setFrequent] = useState<DetectedFood[] | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  // A product being logged: picked from "Tus productos" or just read from a label.
  const [picking, setPicking] = useState<{ product: ProductInfo; id?: string; fromLabel: boolean } | null>(null);
  const [editingLabel, setEditingLabel] = useState(false);
  const [label, setLabel] = useState<{ status: "idle" | "reading" } | { status: "failed"; message: string }>({
    status: "idle",
  });
  const labelInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    listProducts()
      .then((items) => !cancelled && setProducts(items))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    getFrequentFoods()
      .then((foods) => !cancelled && setFrequent(foods))
      .catch(() => !cancelled && setFrequent([]));
    return () => {
      cancelled = true;
    };
  }, []);

  async function calculate() {
    const text = description.trim();
    if (!text || estimate.status === "loading") return;
    setEstimate({ status: "loading" });
    try {
      const result = await estimateFoods(text);
      setEstimate(
        result.isFood && result.foods.length > 0
          ? { status: "done", foods: result.foods }
          : { status: "failed", message: "No reconocimos alimentos en ese texto. Prueba con algo como “2 huevos fritos”." },
      );
    } catch (error) {
      setEstimate({
        status: "failed",
        message:
          error instanceof AnalysisRateLimitedError
            ? "La IA está saturada en este momento. Intenta en unos segundos o ingrésalo manualmente."
            : "No pudimos calcularlo. Revisa tu conexión e intenta de nuevo.",
      });
    }
  }

  async function readLabel(file: File) {
    setLabel({ status: "reading" });
    try {
      // Labels have small print: send a sharper photo than for meals.
      const photo = await preparePhoto(file, { maxSide: 1600 });
      URL.revokeObjectURL(photo.previewUrl);
      const reading = await readNutritionLabel(photo);
      if (!reading) {
        setLabel({
          status: "failed",
          message: "No pudimos leer la tabla. Toma la foto de frente, con buena luz y sin reflejos.",
        });
        return;
      }
      setLabel({ status: "idle" });
      setEditingLabel(false);
      setPicking({ product: reading, fromLabel: true });
    } catch (error) {
      setLabel({
        status: "failed",
        message:
          error instanceof AnalysisRateLimitedError
            ? "La IA está saturada en este momento. Intenta en unos segundos."
            : "No pudimos leer la foto. Revisa tu conexión e intenta de nuevo.",
      });
    }
  }

  function addProduct(food: DetectedFood) {
    if (!picking) return;
    // Remember it (new from a label, or just mark it as used); logging must not wait for this.
    void saveProduct(picking.product, picking.id).catch(() => undefined);
    onAdd([food]);
  }

  // While typing: the saved products the text refers to. Otherwise: the latest ones.
  const typing = description.trim().length > 0;
  const shownProducts = typing ? matchProducts(products, description).slice(0, 3) : products.slice(0, 5);

  if (picking) {
    const { product } = picking;
    return (
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setPicking(null)}
            className="text-sm font-medium text-zinc-500 hover:text-zinc-300"
          >
            ‹ Volver
          </button>
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-medium text-zinc-500 hover:text-zinc-300"
          >
            Cancelar
          </button>
        </div>

        {picking.fromLabel && (
          <p className="rounded-2xl bg-emerald-500/10 px-4 py-2.5 text-xs leading-relaxed text-emerald-300">
            Leímos la tabla nutricional. Compárala con el empaque y corrige si algo no coincide: se
            guardará en tus productos para la próxima vez.
          </p>
        )}

        {editingLabel ? (
          <ProductFields value={product} onChange={(next) => setPicking({ ...picking, product: next })} />
        ) : (
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-zinc-100">{product.name}</h2>
              <p className="text-xs text-zinc-500">
                {servingSummary(product)} · P {product.protein} · C {product.carbs} · G {product.fat}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditingLabel(true)}
              className="shrink-0 rounded-xl bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-700"
            >
              Corregir
            </button>
          </div>
        )}

        {isValidProduct(product) ? (
          <AmountPicker
            key={`${product.servingGrams}-${product.unitName}-${product.unitsPerServing}`}
            product={product}
            initialAmount={picking.fromLabel ? 1 : parseAmount(description)}
            onAdd={addProduct}
          />
        ) : (
          <p className="text-sm text-amber-400">Completa el nombre, la porción en gramos y las calorías.</p>
        )}
      </div>
    );
  }

  const estimated = estimate.status === "done" ? estimate.foods : [];
  const estimatedTotal = sumFoods(estimated);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-zinc-100">Agregar alimento</h2>
        <button
          type="button"
          onClick={onClose}
          className="text-sm font-medium text-zinc-500 hover:text-zinc-300 active:text-zinc-300"
        >
          Cancelar
        </button>
      </div>

      {/* Describe it: the AI estimates grams, calories and macros. */}
      <form
        className="flex flex-col gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void calculate();
        }}
      >
        <label htmlFor="food-description" className="text-xs font-medium text-zinc-500">
          ¿Qué comiste? Escríbelo como lo dirías
        </label>
        <textarea
          id="food-description"
          rows={3}
          className="w-full resize-none rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-base leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500/60 focus:outline-none"
          value={description}
          onChange={(e) => {
            setDescription(e.target.value.slice(0, MAX_DESCRIPTION));
            if (estimate.status !== "loading") setEstimate({ status: "idle" });
          }}
          onKeyDown={(e) => {
            // Enter adds a line; Ctrl/⌘ + Enter calculates.
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              void calculate();
            }
          }}
          placeholder="Ej. 2 tazas de arroz con 1 huevo frito y medio aguacate"
          autoFocus
        />
        <div className="flex items-center justify-between gap-3">
          <p className="px-1 text-xs text-zinc-600">
            Tazas, unidades, cucharadas o marcas.{" "}
            <span className="tabular-nums">
              {description.length}/{MAX_DESCRIPTION}
            </span>
          </p>
          <button
            type="submit"
            disabled={!description.trim() || estimate.status === "loading"}
            className="flex shrink-0 items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-zinc-950 transition-all hover:bg-emerald-400 active:scale-[0.97] disabled:opacity-40"
          >
            {estimate.status === "loading" && (
              <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            )}
            {estimate.status === "loading" ? "Calculando…" : "Calcular con IA"}
          </button>
        </div>

        <AnimatePresence initial={false}>
          {estimate.status === "failed" && (
            <motion.p
              key="failed"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="px-1 text-sm text-amber-400"
              role="alert"
            >
              {estimate.message}
            </motion.p>
          )}
          {estimate.status === "done" && (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-1 flex flex-col gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-3"
            >
              <div className="flex flex-col gap-2">
                {estimated.map((food, i) => (
                  <div key={`${food.name}-${i}`} className="flex items-center gap-2">
                    <FoodLine food={food} />
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onAdd(estimated)}
                className="w-full rounded-2xl bg-emerald-500 py-3 text-sm font-bold text-zinc-950 transition-all hover:bg-emerald-400 active:scale-[0.98]"
              >
                Agregar {estimated.length > 1 ? `${estimated.length} alimentos` : "alimento"} ·{" "}
                {estimatedTotal.calories} kcal
              </button>
              <p className="text-center text-xs leading-relaxed text-zinc-500">
                Es una estimación de la IA y puede variar. Si es un producto empacado, compárala con la
                tabla nutricional; luego puedes ajustar cada alimento.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      {/* Saved products the text refers to: exact label values, no AI needed. */}
      {shownProducts.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <p className="px-1 text-xs font-semibold uppercase tracking-wider text-emerald-400/80">
            {typing ? "Coincide con tus productos" : "Tus productos"}
          </p>
          {shownProducts.map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => setPicking({ product, id: product.id, fromLabel: false })}
              className="flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 px-3 py-2.5 text-left transition-colors hover:bg-emerald-500/10"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-zinc-100">{product.name}</span>
                <span className="block text-xs text-zinc-500">{servingSummary(product)}</span>
              </span>
              <span className="text-xs font-semibold text-emerald-400">Usar ›</span>
            </button>
          ))}
        </div>
      )}

      {/* Packaged product: read its nutrition label. */}
      <div className="flex flex-col gap-2">
        <input
          ref={labelInput}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void readLabel(file);
          }}
        />
        <button
          type="button"
          onClick={() => labelInput.current?.click()}
          disabled={label.status === "reading"}
          className="flex w-full items-center gap-3 rounded-2xl border border-zinc-700 px-4 py-3 text-left transition-colors hover:bg-zinc-800 disabled:opacity-60"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-800 text-emerald-400">
            {label.status === "reading" ? (
              <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="5" y="3" width="14" height="18" rx="2" stroke="currentColor" strokeWidth="1.75" />
                <path d="M8 8H16M8 12H16M8 16H13" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
              </svg>
            )}
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-zinc-100">
              {label.status === "reading" ? "Leyendo la tabla…" : "Foto de la tabla nutricional"}
            </span>
            <span className="block text-xs text-zinc-500">Para productos empacados: valores exactos del empaque</span>
          </span>
        </button>
        {label.status === "failed" && (
          <p className="px-1 text-sm text-amber-400" role="alert">
            {label.message}
          </p>
        )}
      </div>

      {/* The user's own history: one tap to log it again. */}
      <div className="flex flex-col gap-2">
        <p className="px-1 text-xs font-semibold uppercase tracking-wider text-zinc-500">Tus frecuentes</p>
        {frequent === null ? (
          <div className="flex flex-col gap-2 animate-pulse" aria-hidden>
            {[0, 1].map((i) => (
              <div key={i} className="h-[52px] rounded-2xl bg-zinc-800/50" />
            ))}
          </div>
        ) : frequent.length === 0 ? (
          <p className="px-1 text-sm text-zinc-500">
            Aquí aparecerán los alimentos que registres seguido, para agregarlos con un toque.
          </p>
        ) : (
          <div className="flex max-h-56 flex-col gap-1.5 overflow-y-auto pr-1">
            {frequent.map((food) => (
              <button
                key={food.name}
                type="button"
                onClick={() => onAdd([food])}
                className="flex items-center gap-3 rounded-2xl bg-zinc-800/50 px-3 py-2.5 text-left transition-colors hover:bg-zinc-800 active:scale-[0.99]"
                aria-label={`Agregar ${food.name}`}
              >
                <FoodLine food={food} />
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                  <PlusIcon />
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onManual}
        className="w-full rounded-2xl border border-zinc-700 py-3 text-sm font-semibold text-zinc-300 transition-colors hover:bg-zinc-800"
      >
        Ya sé las calorías: ingresarlas a mano
      </button>
    </div>
  );
}
