"use client";

interface Step2Data {
  weight: number | "";
  height: number | "";
}

interface Step2Props {
  data: Step2Data;
  onChange: (updates: Partial<Step2Data>) => void;
}

function BigNumberInput({
  label,
  unit,
  value,
  onChange,
  placeholder,
  min,
  max,
}: {
  label: string;
  unit: string;
  value: number | "";
  onChange: (val: number | "") => void;
  placeholder: string;
  min: number;
  max: number;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-3xl bg-zinc-900 border border-zinc-800/60 p-5 shadow-sm">
      <span className="text-sm font-medium text-zinc-400">{label}</span>
      <div className="flex items-end gap-2">
        <input
          type="number"
          value={value}
          onChange={(e) =>
            onChange(e.target.value === "" ? "" : Number(e.target.value))
          }
          placeholder={placeholder}
          min={min}
          max={max}
          className="w-full bg-transparent text-white text-5xl font-bold focus:outline-none placeholder-zinc-700 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        />
        <span className="text-zinc-500 text-xl font-medium mb-1.5">{unit}</span>
      </div>
    </div>
  );
}

export default function Step2PhysicalData({ data, onChange }: Step2Props) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">Datos físicos</h2>
        <p className="text-zinc-400 text-sm">
          Usados para calcular tus necesidades calóricas con precisión
        </p>
      </div>

      <BigNumberInput
        label="Peso"
        unit="kg"
        value={data.weight}
        onChange={(val) => onChange({ weight: val })}
        placeholder="70"
        min={30}
        max={300}
      />

      <BigNumberInput
        label="Estatura"
        unit="cm"
        value={data.height}
        onChange={(val) => onChange({ height: val })}
        placeholder="170"
        min={100}
        max={250}
      />
    </div>
  );
}
