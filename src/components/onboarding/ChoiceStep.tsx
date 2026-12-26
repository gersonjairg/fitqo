"use client";

import { motion } from "framer-motion";
import type { Option } from "./options";

interface ChoiceStepProps<T extends string> {
  options: Option<T>[];
  value: T | "";
  onSelect: (value: T) => void;
  /** Two-column grid with large emoji (for short lists like sex). An odd last option spans the full width. */
  grid?: boolean;
}

/** Big tappable option cards; the parent auto-advances after a selection. */
export default function ChoiceStep<T extends string>({
  options,
  value,
  onSelect,
  grid = false,
}: ChoiceStepProps<T>) {
  return (
    <div className={grid ? "grid grid-cols-2 gap-3" : "flex flex-col gap-3"} role="radiogroup">
      {options.map((opt, index) => {
        const selected = value === opt.value;
        const wide = grid && options.length % 2 === 1 && index === options.length - 1;
        return (
          <motion.button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onSelect(opt.value)}
            whileTap={{ scale: 0.97 }}
            animate={selected ? { scale: [1, 1.05, 1] } : { scale: 1 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className={`rounded-3xl border text-left transition-colors ${
              wide
                ? "col-span-2 flex items-center justify-center gap-3 px-5 py-4"
                : grid
                  ? "flex flex-col items-center justify-center gap-2 py-8"
                  : "flex items-center gap-4 px-5 py-4"
            } ${
              selected
                ? "border-emerald-500 bg-emerald-500/10"
                : "border-zinc-800/60 bg-zinc-900 active:bg-zinc-800"
            }`}
          >
            <span className={grid && !wide ? "text-5xl" : "text-3xl"}>{opt.emoji}</span>
            <div className={`flex flex-col ${grid && !wide ? "items-center" : ""}`}>
              <span
                className={`text-base font-bold ${selected ? "text-emerald-400" : "text-white"}`}
              >
                {opt.label}
              </span>
              {opt.description && (
                <span className="text-xs text-zinc-500">{opt.description}</span>
              )}
            </div>
            {selected && !grid && (
              <span className="text-lg font-bold text-emerald-500">✓</span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
