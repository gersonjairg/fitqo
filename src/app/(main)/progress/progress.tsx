import { Emoji } from "@/components/shared/Emoji";

/** Placeholder until body tracking (Phase 6): the tab bar already links here. */
export default function ProgressScreen() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col gap-5 px-4 pb-8 pt-6">
      <div className="px-1">
        <h1 className="text-xl font-bold text-white">Progreso</h1>
        <p className="text-sm text-zinc-500">Tu cuerpo, semana a semana</p>
      </div>
      <section className="flex flex-col items-center gap-3 rounded-3xl border border-zinc-800/60 bg-zinc-900 px-6 py-10 text-center shadow-sm">
        <Emoji emoji="📈" size={48} />
        <h2 className="text-base font-bold text-white">Muy pronto</h2>
        <p className="max-w-xs text-sm text-zinc-400">
          Aquí podrás registrar tu peso, tus medidas y fotos de progreso, y ver cómo cambian con el tiempo.
        </p>
      </section>
    </div>
  );
}
