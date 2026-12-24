"use client";

import { capitalizeName } from "@/lib/utils/names";

interface NameStepProps {
  value: string;
  onChange: (value: string) => void;
  onEnter: () => void;
}

export default function NameStep({ value, onChange, onEnter }: NameStepProps) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(capitalizeName(e.target.value))}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          onEnter();
        }
      }}
      autoFocus
      autoComplete="name"
      autoCapitalize="words"
      enterKeyHint="next"
      maxLength={40}
      placeholder="Tu nombre"
      aria-label="Nombre"
      className="w-full rounded-3xl border border-zinc-800/60 bg-zinc-900 px-5 py-5 text-2xl font-bold text-white placeholder-zinc-700 shadow-sm transition-colors focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
    />
  );
}
