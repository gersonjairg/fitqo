import { Flame, Sparkles } from "lucide-react";
import { Emoji } from "@/components/shared/Emoji";

const detected = [
  { name: "Pechuga de pollo", grams: 150, kcal: 248 },
  { name: "Arroz blanco", grams: 120, kcal: 156 },
  { name: "Ensalada mixta", grams: 80, kcal: 36 },
];

const macros = [
  // Same colors as the app (src/components/meals/Macros.tsx).
  { label: "Proteína", value: 52, goal: 150, color: "bg-blue-400" },
  { label: "Carbos", value: 41, goal: 220, color: "bg-amber-400" },
  { label: "Grasa", value: 9, goal: 65, color: "bg-rose-400" },
];

/**
 * Illustration of the meal-analysis result screen inside a phone frame.
 * Pure markup (no images) so it stays sharp and light.
 */
export function PhoneMockup() {
  return (
    <div className="relative mx-auto w-[280px] sm:w-[300px]" aria-hidden>
      {/* Glow */}
      <div className="absolute inset-0 -z-10 scale-110 rounded-full bg-emerald-500/20 blur-[80px]" />

      {/* Phone frame */}
      <div className="rounded-[3rem] border border-zinc-700/70 bg-zinc-900 p-2.5 shadow-2xl shadow-black/60">
        <div className="relative overflow-hidden rounded-[2.4rem] bg-zinc-950">
          {/* Dynamic island */}
          <div className="absolute left-1/2 top-2.5 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-black" />

          {/* Meal photo */}
          <div className="relative h-44 bg-gradient-to-br from-amber-200/30 via-orange-300/20 to-emerald-400/30">
            <div className="absolute inset-0 flex items-center justify-center gap-1" aria-hidden>
              <Emoji emoji="🍗" size={60} />
              <Emoji emoji="🍚" size={60} />
              <Emoji emoji="🥗" size={60} />
            </div>
            <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-zinc-950/80 px-3 py-1 text-[11px] font-semibold text-emerald-400 backdrop-blur">
              <Sparkles className="h-3 w-3" />
              Analizado con IA
            </div>
          </div>

          <div className="flex flex-col gap-3 p-4">
            {/* Total */}
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[11px] font-medium text-zinc-500">Almuerzo</p>
                <p className="text-2xl font-black text-zinc-50">
                  440 <span className="text-sm font-semibold text-zinc-500">kcal</span>
                </p>
              </div>
              <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-400">
                3 alimentos
              </span>
            </div>

            {/* Detected foods */}
            <div className="flex flex-col divide-y divide-zinc-800/80 rounded-2xl bg-zinc-900 px-3">
              {detected.map((food) => (
                <div key={food.name} className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-xs font-semibold text-zinc-100">{food.name}</p>
                    <p className="text-[10px] text-zinc-500">{food.grams} g</p>
                  </div>
                  <p className="text-xs font-semibold text-zinc-300">{food.kcal} kcal</p>
                </div>
              ))}
            </div>

            {/* Macro bars */}
            <div className="flex flex-col gap-2">
              {macros.map((m) => (
                <div key={m.label} className="flex flex-col gap-1">
                  <div className="flex justify-between text-[10px] font-medium">
                    <span className="text-zinc-400">{m.label}</span>
                    <span className="text-zinc-500">
                      {m.value} / {m.goal} g
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className={`h-full rounded-full ${m.color}`}
                      style={{ width: `${Math.round((m.value / m.goal) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-1 flex h-10 items-center justify-center rounded-2xl bg-emerald-500 text-xs font-bold text-zinc-950">
              Guardar comida
            </div>
          </div>
        </div>
      </div>

      {/* Floating streak chip */}
      <div className="absolute -right-4 top-24 flex items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/95 px-3 py-2 shadow-xl backdrop-blur sm:-right-10">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange-500/15">
          <Flame className="h-4 w-4 text-orange-400" />
        </span>
        <div>
          <p className="text-xs font-bold text-zinc-100">12 días</p>
          <p className="text-[10px] text-zinc-500">de racha</p>
        </div>
      </div>
    </div>
  );
}
