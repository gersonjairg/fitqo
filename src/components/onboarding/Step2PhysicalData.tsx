"use client";

import NumberField from "./NumberField";
import { RANGES } from "@/lib/utils/number-input";

interface Step2Data {
  weight: number | "";
  height: number | "";
}

interface Step2Props {
  data: Step2Data;
  onChange: (updates: Partial<Step2Data>) => void;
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

      <NumberField
        variant="big"
        label="Peso"
        unit="kg"
        value={data.weight}
        onChange={(val) => onChange({ weight: val })}
        placeholder="70"
        range={RANGES.weight}
        decimal
        step={0.5}
        hint="Ingresa un peso entre 30 y 300 kg"
      />

      <NumberField
        variant="big"
        label="Estatura"
        unit="cm"
        value={data.height}
        onChange={(val) => onChange({ height: val })}
        placeholder="170"
        range={RANGES.height}
        hint="Ingresa una estatura entre 100 y 250 cm"
      />
    </div>
  );
}
