"use client";

import { MacroDotLabel, MacroInline, type MacroKey } from "./Macros";
import { useState } from "react";
import {
  type AmountUnit,
  type ProductInfo,
  describeAmount,
  hasUnits,
  pluralize,
  productToFood,
} from "@/lib/meals/products";
import { parseNumberText, sanitizeNumberText } from "@/lib/utils/number-input";

const inputClass =
  "w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-base text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500/60 focus:outline-none";

const STEP: Record<AmountUnit, number> = { unit: 1, serving: 0.5, grams: 10 };

/** "Porción: 6 galletas (50 g) · 235 kcal" */
export function servingSummary(product: ProductInfo): string {
  const units = hasUnits(product)
    ? `${String(product.unitsPerServing).replace(".", ",")} ${pluralize(product.unitName as string, product.unitsPerServing as number)} `
    : "";
  return `Porción: ${units}(${product.servingGrams} g) · ${product.calories} kcal`;
}

/**
 * "¿Cuánto comiste?": amount + unit (galletas, porciones or grams), with the
 * resulting calories and macros shown live.
 */
export function AmountPicker({
  product,
  initialAmount,
  onAdd,
}: {
  product: ProductInfo;
  initialAmount?: number | null;
  onAdd: (food: ReturnType<typeof productToFood>) => void;
}) {
  const units: AmountUnit[] = hasUnits(product) ? ["unit", "serving", "grams"] : ["serving", "grams"];
  const [unit, setUnit] = useState<AmountUnit>(units[0]);
  const [text, setText] = useState(String(initialAmount && initialAmount > 0 ? initialAmount : 1).replace(".", ","));

  const parsed = parseNumberText(text);
  const amount = parsed === "" ? 0 : parsed;
  const food = productToFood(product, amount, unit);

  const unitLabel = (u: AmountUnit) =>
    u === "grams" ? "gramos" : u === "serving" ? "porciones" : pluralize(product.unitName as string, 2);

  function step(direction: 1 | -1) {
    const next = Math.max(0, Math.round((amount + direction * STEP[unit]) * 10) / 10);
    setText(String(next).replace(".", ","));
  }

  function changeUnit(next: AmountUnit) {
    if (next === unit) return;
    // Keep the same quantity eaten when switching units.
    const grams = food.grams;
    const converted =
      next === "grams"
        ? grams
        : next === "serving"
          ? grams / product.servingGrams
          : (grams * (product.unitsPerServing as number)) / product.servingGrams;
    setUnit(next);
    setText(String(Math.round(converted * 10) / 10).replace(".", ","));
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs font-medium text-zinc-500">¿Cuánto comiste?</p>

      <div className="flex rounded-2xl bg-zinc-950 p-1" role="group" aria-label="Unidad">
        {units.map((u) => (
          <button
            key={u}
            type="button"
            onClick={() => changeUnit(u)}
            aria-pressed={unit === u}
            className={[
              "flex-1 rounded-xl py-2 text-sm font-semibold capitalize transition-colors",
              unit === u ? "bg-zinc-800 text-emerald-400" : "text-zinc-500 hover:text-zinc-300",
            ].join(" ")}
          >
            {unitLabel(u)}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => step(-1)}
          className="h-12 w-12 shrink-0 rounded-2xl bg-zinc-800 text-xl font-bold text-zinc-200 hover:bg-zinc-700 active:scale-95"
          aria-label="Menos"
        >
          −
        </button>
        <input
          className={`${inputClass} text-center text-xl font-bold`}
          inputMode="decimal"
          value={text}
          onChange={(e) => setText(sanitizeNumberText(e.target.value, true))}
          aria-label={`Cantidad en ${unitLabel(unit)}`}
        />
        <button
          type="button"
          onClick={() => step(1)}
          className="h-12 w-12 shrink-0 rounded-2xl bg-zinc-800 text-xl font-bold text-zinc-200 hover:bg-zinc-700 active:scale-95"
          aria-label="Más"
        >
          +
        </button>
      </div>

      <div className="rounded-2xl bg-zinc-950/60 px-4 py-3 text-center">
        <p className="text-2xl font-bold text-emerald-400">
          {food.calories} <span className="text-sm font-medium text-zinc-500">kcal</span>
        </p>
        <p className="mt-0.5 text-xs text-zinc-500">
          {describeAmount(product, amount, unit)} · {food.grams} g
        </p>
        <div className="mt-1.5 flex justify-center">
          <MacroInline values={food} />
        </div>
      </div>

      <button
        type="button"
        disabled={amount <= 0}
        onClick={() => onAdd(food)}
        className="w-full rounded-2xl bg-emerald-500 py-4 text-base font-bold text-zinc-950 transition-all hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-40"
      >
        Agregar
      </button>
    </div>
  );
}

type NumberKey = "servingGrams" | "unitsPerServing" | "calories" | "protein" | "carbs" | "fat";

const LABEL_FIELDS: { key: NumberKey; label: string; decimal: boolean }[] = [
  { key: "calories", label: "Calorías (kcal)", decimal: false },
  { key: "protein", label: "Proteína (g)", decimal: true },
  { key: "carbs", label: "Carbohidratos (g)", decimal: true },
  { key: "fat", label: "Grasa total (g)", decimal: true },
];

/**
 * The product as read from its label, editable: the AI may misread a number,
 * and the user can compare it with the package before saving.
 */
export function ProductFields({
  value,
  onChange,
}: {
  value: ProductInfo;
  onChange: (next: ProductInfo) => void;
}) {
  const [texts, setTexts] = useState<Record<NumberKey, string>>(() => ({
    servingGrams: value.servingGrams ? String(value.servingGrams) : "",
    unitsPerServing: value.unitsPerServing ? String(value.unitsPerServing) : "",
    calories: String(value.calories),
    protein: String(value.protein),
    carbs: String(value.carbs),
    fat: String(value.fat),
  }));

  function setNumber(key: NumberKey, raw: string, decimal: boolean) {
    const text = sanitizeNumberText(raw, decimal);
    setTexts((t) => ({ ...t, [key]: text }));
    const n = parseNumberText(text);
    onChange({ ...value, [key]: n === "" ? (key === "unitsPerServing" ? null : 0) : n });
  }

  return (
    <div className="flex flex-col gap-3">
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-zinc-500">Producto</span>
        <input
          className={inputClass}
          value={value.name}
          onChange={(e) => onChange({ ...value, name: e.target.value.slice(0, 50) })}
        />
      </label>

      <div className="grid grid-cols-[1fr_1fr_1.3fr] gap-2">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-zinc-500">Porción (g)</span>
          <input
            className={inputClass}
            inputMode="decimal"
            value={texts.servingGrams}
            onChange={(e) => setNumber("servingGrams", e.target.value, true)}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-zinc-500">Unidades</span>
          <input
            className={inputClass}
            inputMode="decimal"
            value={texts.unitsPerServing}
            placeholder="—"
            onChange={(e) => setNumber("unitsPerServing", e.target.value, true)}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-zinc-500">Unidad</span>
          <input
            className={inputClass}
            value={value.unitName ?? ""}
            placeholder="galleta"
            onChange={(e) => onChange({ ...value, unitName: e.target.value.slice(0, 30).toLowerCase() || null })}
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {LABEL_FIELDS.map((field) => (
          <label key={field.key} className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-zinc-500">
              {field.key === "calories" ? (
                `${field.label} por porción`
              ) : (
                <MacroDotLabel macro={field.key as MacroKey}>{field.label} por porción</MacroDotLabel>
              )}
            </span>
            <input
              className={inputClass}
              inputMode={field.decimal ? "decimal" : "numeric"}
              value={texts[field.key]}
              onChange={(e) => setNumber(field.key, e.target.value, field.decimal)}
            />
          </label>
        ))}
      </div>
    </div>
  );
}

/** A product is usable once it has a name, a serving size and calories. */
export function isValidProduct(product: ProductInfo): boolean {
  return product.name.trim().length > 0 && product.servingGrams > 0 && product.calories >= 0;
}
