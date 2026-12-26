"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { MealHeader, mealLayout } from "@/components/meals/MealFoods";
import { BodyForm } from "@/components/progress/BodyForm";
import { type BodyRecord, deleteBodyRecord, getBodyRecord } from "@/lib/data/body";
import { getMyProfile } from "@/lib/data/profile";
import { dayLabel } from "@/lib/workouts/calendar";

type LoadState = { status: "loading" } | { status: "missing" } | { status: "error" } | { status: "ready"; record: BodyRecord };

/** View, edit or delete a weigh-in. */
export default function BodyRecordScreen() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [load, setLoad] = useState<LoadState>({ status: "loading" });
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sex, setSex] = useState<"male" | "female" | null>(null);
  const back = () => router.push("/progress");

  useEffect(() => {
    let cancelled = false;
    getMyProfile()
      .then((p) => !cancelled && setSex(p?.sex ?? null))
      .catch(() => {});
    getBodyRecord(id)
      .then((record) => !cancelled && setLoad(record ? { status: "ready", record } : { status: "missing" }))
      .catch(() => !cancelled && setLoad({ status: "error" }));
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function remove(record: BodyRecord) {
    setDeleting(true);
    setError(null);
    try {
      await deleteBodyRecord(record);
      back();
    } catch {
      setError("No pudimos eliminar el registro. Revisa tu conexión e inténtalo de nuevo.");
      setDeleting(false);
    }
  }

  return (
    <div className={mealLayout.page}>
      <MealHeader title="Registro" subtitle={load.status === "ready" ? dayLabel(load.record.date) : undefined} onBack={back} />
      <div className="px-5 lg:max-w-md">
        {load.status === "loading" ? (
          <div className="h-64 animate-pulse rounded-3xl bg-zinc-900/60" aria-hidden />
        ) : load.status !== "ready" ? (
          <div className="flex flex-col gap-4 rounded-3xl border border-zinc-800/60 bg-zinc-900/60 p-5">
            <p className="text-base font-bold text-zinc-100">
              {load.status === "missing" ? "Este registro ya no existe" : "No pudimos cargar el registro"}
            </p>
            <button type="button" onClick={back} className="rounded-2xl bg-zinc-800 py-3 text-sm font-semibold text-zinc-200">
              Volver a Progreso
            </button>
          </div>
        ) : (
          <BodyForm
            key={`${load.record.id}@${load.record.updatedAt}`}
            initial={load.record}
            sex={sex}
            onSaved={back}
            footer={
              <div className="flex flex-col gap-3">
                {error && (
                  <p className="text-sm text-red-400" role="alert">
                    {error}
                  </p>
                )}
                {confirmDelete ? (
                  <div className="flex flex-col gap-3 rounded-3xl border border-red-500/30 bg-red-500/5 p-4">
                    <p className="text-sm text-zinc-300">¿Eliminar este registro y sus fotos? No se puede deshacer.</p>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setConfirmDelete(false)} disabled={deleting} className="flex-1 rounded-2xl bg-zinc-800 py-3 text-sm font-semibold text-zinc-200">
                        Cancelar
                      </button>
                      <button type="button" onClick={() => remove(load.record)} disabled={deleting} className="flex-1 rounded-2xl bg-red-500 py-3 text-sm font-bold text-white disabled:opacity-50">
                        {deleting ? "Eliminando…" : "Eliminar"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button type="button" onClick={() => setConfirmDelete(true)} className="rounded-2xl py-3 text-sm font-semibold text-red-400 hover:bg-red-500/10">
                    Eliminar registro
                  </button>
                )}
              </div>
            }
          />
        )}
      </div>
    </div>
  );
}
