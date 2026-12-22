"use client";

import { useState } from "react";
import {
  type NumberRange,
  formatNumberText,
  isInRange,
  parseNumberText,
  sanitizeNumberText,
  stepValue,
} from "@/lib/utils/number-input";

interface NumberFieldProps {
  label: string;
  value: number | "";
  onChange: (value: number | "") => void;
  range: NumberRange;
  /** Allow one decimal (weight). Integer-only otherwise. */
  decimal?: boolean;
  /** Stepper increment. Defaults to 1. */
  step?: number;
  unit?: string;
  placeholder?: string;
  /** Spanish hint shown when the value is out of range. */
  hint: string;
  /** "big" = large-number card style (onboarding); "compact" = regular input. */
  variant?: "big" | "compact";
  autoFocus?: boolean;
  /** Called when the user presses Enter. */
  onEnter?: () => void;
}

function StepButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-zinc-800/60 bg-zinc-800 text-2xl font-semibold text-zinc-200 active:bg-zinc-700 transition-colors select-none"
    >
      {children}
    </button>
  );
}

export default function NumberField({
  label,
  value,
  onChange,
  range,
  decimal = false,
  step = 1,
  unit,
  placeholder,
  hint,
  variant = "compact",
  autoFocus = false,
  onEnter,
}: NumberFieldProps) {
  const [text, setText] = useState(formatNumberText(value));

  function handleText(raw: string) {
    const clean = sanitizeNumberText(raw, decimal);
    setText(clean);
    onChange(parseNumberText(clean));
  }

  function handleStep(delta: number) {
    const next = stepValue(value, delta, range);
    setText(formatNumberText(next));
    onChange(next);
  }

  const invalid = value !== "" && !isInRange(value, range);
  const big = variant === "big";

  const input = (
    <input
      type="text"
      inputMode={decimal ? "decimal" : "numeric"}
      pattern={decimal ? "[0-9]*[.,]?[0-9]?" : "[0-9]*"}
      autoComplete="off"
      enterKeyHint="done"
      autoFocus={autoFocus}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          onEnter?.();
        }
      }}
      value={text}
      onChange={(e) => handleText(e.target.value)}
      placeholder={placeholder}
      aria-invalid={invalid}
      className={
        big
          ? "w-full min-w-0 bg-transparent text-white text-5xl font-bold focus:outline-none placeholder-zinc-700"
          : `w-full min-w-0 rounded-2xl bg-zinc-900 border text-white placeholder-zinc-600 px-4 py-3.5 text-base focus:outline-none focus:ring-1 transition-colors ${
              invalid
                ? "border-red-500/70 focus:border-red-500 focus:ring-red-500"
                : "border-zinc-800/60 focus:border-emerald-500 focus:ring-emerald-500"
            }`
      }
    />
  );

  const hintEl = invalid ? (
    <p className="text-xs text-red-400">{hint}</p>
  ) : null;

  if (big) {
    return (
      <div
        className={`flex flex-col gap-2 rounded-3xl bg-zinc-900 border p-5 shadow-sm ${
          invalid ? "border-red-500/60" : "border-zinc-800/60"
        }`}
      >
        <span className="text-sm font-medium text-zinc-400">{label}</span>
        <div className="flex items-center gap-3">
          <StepButton label={`Disminuir ${label.toLowerCase()}`} onClick={() => handleStep(-step)}>
            −
          </StepButton>
          <div className="flex min-w-0 flex-1 items-end gap-2">
            {input}
            {unit && (
              <span className="text-zinc-500 text-xl font-medium mb-1.5">{unit}</span>
            )}
          </div>
          <StepButton label={`Aumentar ${label.toLowerCase()}`} onClick={() => handleStep(step)}>
            +
          </StepButton>
        </div>
        {hintEl}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-zinc-300">{label}</label>
      <div className="flex items-center gap-3">
        <StepButton label={`Disminuir ${label.toLowerCase()}`} onClick={() => handleStep(-step)}>
          −
        </StepButton>
        {input}
        <StepButton label={`Aumentar ${label.toLowerCase()}`} onClick={() => handleStep(step)}>
          +
        </StepButton>
      </div>
      {hintEl}
    </div>
  );
}
