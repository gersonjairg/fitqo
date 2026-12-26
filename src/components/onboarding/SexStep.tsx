"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Mars, Venus } from "lucide-react";
import type { Sex } from "@/lib/types";
import ChoiceStep from "./ChoiceStep";
import type { Option } from "./options";

/**
 * The metabolic profile for the calorie formula. It asks about the body
 * (hormones), not identity: Mifflin-St Jeor only has male and female
 * constants. The "¿Cuál elijo?" help explains which one to pick.
 */
const PROFILE_OPTIONS: Option<Sex>[] = [
  { value: "male", label: "Masculino", description: "", emoji: "♂️", icon: Mars, tone: "sky" },
  { value: "female", label: "Femenino", description: "", emoji: "♀️", icon: Venus, tone: "rose" },
];

interface SexStepProps {
  value: Sex | "";
  onSelect: (value: Sex) => void;
}

export default function SexStep({ value, onSelect }: SexStepProps) {
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <ChoiceStep grid options={PROFILE_OPTIONS} value={value} onSelect={onSelect} />

      <div className="rounded-3xl border border-zinc-800/60 bg-zinc-900/60">
        <button
          type="button"
          onClick={() => setHelpOpen((open) => !open)}
          aria-expanded={helpOpen}
          className="flex w-full items-center justify-between px-5 py-3.5 text-left text-sm font-semibold text-zinc-200"
        >
          ¿Cuál elijo?
          <span className={`text-zinc-500 transition-transform ${helpOpen ? "rotate-90" : ""}`} aria-hidden>
            ›
          </span>
        </button>
        <AnimatePresence initial={false}>
          {helpOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <ul className="flex flex-col gap-2 px-5 pb-4 text-sm leading-relaxed text-zinc-400">
                <li>
                  Las hormonas cambian cuánto músculo tienes y cuántas calorías quemas. Por eso la fórmula
                  necesita uno de estos dos perfiles; no tiene que ver con cómo te identificas.
                </li>
                <li>
                  Si llevas más de un año en terapia hormonal, elige el perfil de tus hormonas actuales.
                </li>
                <li>Si no, elige el que corresponde a tu sexo al nacer.</li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
