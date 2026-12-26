"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MealHeader, mealLayout } from "@/components/meals/MealFoods";
import { BodyForm } from "@/components/progress/BodyForm";
import { listBodyRecords } from "@/lib/data/body";
import { getMyProfile } from "@/lib/data/profile";

/** Log a weigh-in (weight, optional measurements and photos). */
export default function NewBodyRecordScreen() {
  const router = useRouter();
  // Prefill with the last weight (or the profile's): it rarely moves much.
  const [lastWeight, setLastWeight] = useState<number | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    Promise.all([listBodyRecords(), getMyProfile()])
      .then(([records, profile]) => {
        if (!cancelled) setLastWeight(records.at(-1)?.weight ?? profile?.weight ?? null);
      })
      .catch(() => !cancelled && setLastWeight(null));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className={mealLayout.page}>
      <MealHeader title="Registrar peso" onBack={() => router.push("/progress")} />
      <div className="px-5 lg:max-w-md">
        {lastWeight === undefined ? (
          <div className="h-64 animate-pulse rounded-3xl bg-zinc-900/60" aria-hidden />
        ) : (
          <BodyForm lastWeight={lastWeight ?? undefined} onSaved={() => router.push("/progress")} />
        )}
      </div>
    </div>
  );
}
