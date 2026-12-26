import type { LucideIcon } from "lucide-react";

/**
 * Category colors for icon tiles. Full class strings (not built at runtime) so
 * Tailwind keeps them. "brand" is the selected state everywhere.
 */
const TONES = {
  brand: "bg-emerald-500/15 text-emerald-400",
  zinc: "bg-zinc-800 text-zinc-300",
  sky: "bg-sky-500/15 text-sky-400",
  violet: "bg-violet-500/15 text-violet-400",
  amber: "bg-amber-500/15 text-amber-400",
  rose: "bg-rose-500/15 text-rose-400",
  lime: "bg-lime-500/15 text-lime-400",
  indigo: "bg-indigo-500/15 text-indigo-400",
} as const;

export type Tone = keyof typeof TONES;

const SIZES = {
  sm: { box: "size-8 rounded-xl", icon: 17 },
  md: { box: "size-11 rounded-2xl", icon: 22 },
  lg: { box: "size-16 rounded-3xl", icon: 32 },
} as const;

interface IconTileProps {
  icon: LucideIcon;
  tone?: Tone;
  size?: keyof typeof SIZES;
  className?: string;
}

/** A Lucide icon in a rounded, tinted square (the app's replacement for emojis in UI). */
export function IconTile({ icon: Icon, tone = "zinc", size = "md", className = "" }: IconTileProps) {
  const s = SIZES[size];
  return (
    <span
      className={`flex shrink-0 items-center justify-center transition-colors duration-200 ${s.box} ${TONES[tone]} ${className}`}
      aria-hidden
    >
      <Icon size={s.icon} strokeWidth={2.2} />
    </span>
  );
}
