"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { ChevronRight, Info } from "lucide-react";

/**
 * Title row shared by the app's sections: an optional quick link on the right
 * ("Ver Gym ›") and an optional ⓘ that reveals the rules or explanation,
 * so long helper text stays out of the way until asked for.
 */
export function SectionHeader({
  title,
  action,
  info,
  infoLabel = "Cómo funciona",
}: {
  title: string;
  action?: { href: string; label: string };
  info?: React.ReactNode;
  infoLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const infoId = useId();

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-1.5">
          <h2 className="truncate text-base font-bold text-zinc-100">{title}</h2>
          {info && (
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls={infoId}
              aria-label={infoLabel}
              className={`flex size-7 shrink-0 items-center justify-center rounded-full transition-colors ${open ? "bg-zinc-800 text-zinc-200" : "text-zinc-500 hover:text-zinc-300"}`}
            >
              <Info size={16} aria-hidden />
            </button>
          )}
        </div>
        {action && (
          <Link
            href={action.href}
            className="flex shrink-0 items-center gap-0.5 text-sm font-semibold text-emerald-400 hover:text-emerald-300"
          >
            {action.label}
            <ChevronRight size={16} aria-hidden />
          </Link>
        )}
      </div>
      {info && open && (
        <div id={infoId} className="rounded-2xl bg-zinc-800/50 px-3.5 py-3 text-xs leading-relaxed text-zinc-400">
          {info}
        </div>
      )}
    </div>
  );
}
