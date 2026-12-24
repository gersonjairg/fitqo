/**
 * Macros with their name and the dashboard's colors (protein blue, carbs
 * amber, fat rose), instead of bare "P / C / G" initials.
 */
export const MACROS = [
  { key: "protein", label: "Proteína", short: "prot", dot: "bg-blue-400", text: "text-blue-400" },
  { key: "carbs", label: "Carbos", short: "carb", dot: "bg-amber-400", text: "text-amber-400" },
  { key: "fat", label: "Grasa", short: "grasa", dot: "bg-rose-400", text: "text-rose-400" },
] as const;

export type MacroKey = (typeof MACROS)[number]["key"];

/** Color classes of a macro (dot background and text). */
export function macroStyle(key: MacroKey): { dot: string; text: string } {
  const macro = MACROS.find((m) => m.key === key) ?? MACROS[0];
  return { dot: macro.dot, text: macro.text };
}

/** A label with the macro's colored dot, e.g. for form fields: "● Proteína (g)". */
export function MacroDotLabel({ macro, children }: { macro: MacroKey; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${macroStyle(macro).dot}`} aria-hidden />
      {children}
    </span>
  );
}

type MacroValues = { protein: number; carbs: number; fat: number };

function grams(n: number): string {
  return `${Math.round(n * 10) / 10} g`;
}

/** Summary card: three columns, name above the amount. */
export function MacroColumns({ values }: { values: MacroValues }) {
  return (
    <div className="grid grid-cols-3 gap-2 mt-3">
      {MACROS.map((m) => (
        <div key={m.key} className="flex flex-col gap-0.5 rounded-2xl bg-zinc-950/50 px-3 py-2">
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-400">
            <span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} aria-hidden />
            {m.label}
          </span>
          <span className="text-sm font-semibold text-zinc-100 tabular-nums">{grams(values[m.key])}</span>
        </div>
      ))}
    </div>
  );
}

/** One compact line for food rows: "● 58.6 g prot  ● 16 g carb  ● 40 g grasa". */
export function MacroInline({ values }: { values: MacroValues }) {
  return (
    <span className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-zinc-500 tabular-nums">
      {MACROS.map((m) => (
        <span key={m.key} className="flex items-center gap-1" title={m.label}>
          <span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} aria-hidden />
          {grams(values[m.key])} <span className="text-zinc-600">{m.short}</span>
        </span>
      ))}
    </span>
  );
}
