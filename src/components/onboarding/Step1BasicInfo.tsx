"use client";

interface Step1Data {
  name: string;
  age: number | "";
  sex: "male" | "female" | "";
}

interface Step1Props {
  data: Step1Data;
  onChange: (updates: Partial<Step1Data>) => void;
}

export default function Step1BasicInfo({ data, onChange }: Step1Props) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">Información básica</h2>
        <p className="text-zinc-400 text-sm">Cuéntanos un poco sobre ti</p>
      </div>

      {/* Name */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-zinc-300">Nombre</label>
        <input
          type="text"
          value={data.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder="ej. Alex"
          className="w-full rounded-2xl bg-zinc-900 border border-zinc-800/60 text-white placeholder-zinc-600 px-4 py-3.5 text-base focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
        />
      </div>

      {/* Age */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-zinc-300">Edad</label>
        <input
          type="number"
          value={data.age}
          onChange={(e) =>
            onChange({ age: e.target.value === "" ? "" : Number(e.target.value) })
          }
          placeholder="ej. 25"
          min={10}
          max={100}
          className="w-full rounded-2xl bg-zinc-900 border border-zinc-800/60 text-white placeholder-zinc-600 px-4 py-3.5 text-base focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
        />
      </div>

      {/* Sex */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-zinc-300">Sexo</label>
        <div className="grid grid-cols-2 gap-3">
          {(["male", "female"] as const).map((s) => {
            const selected = data.sex === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => onChange({ sex: s })}
                className={`flex flex-col items-center justify-center gap-2 rounded-3xl border py-5 transition-all ${
                  selected
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                    : "border-zinc-800/60 bg-zinc-900 text-zinc-400 active:bg-zinc-800"
                }`}
              >
                <span className="text-3xl">{s === "male" ? "♂" : "♀"}</span>
                <span className="text-sm font-semibold">{s === "male" ? "Hombre" : "Mujer"}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
