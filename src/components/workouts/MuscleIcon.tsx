import type { MuscleGroup } from "@/lib/workouts/workout-types";

/**
 * Muscle map icons for workout groups: a body made of segments, gray, with the
 * trained muscles in the brand green (the style of gym apps like Hevy or
 * Fitbod). Unicode has no muscle emojis, so these are drawn here as SVG.
 */

type Part =
  | "delts"
  | "pecs"
  | "abs"
  | "lats"
  | "lowerBack"
  | "upperArms"
  | "forearms"
  | "thighs"
  | "calves";

const HIGHLIGHT: Partial<Record<MuscleGroup, Part[]>> = {
  chest: ["pecs"],
  back: ["lats", "lowerBack"],
  legs: ["thighs", "calves"],
  shoulders: ["delts"],
  arms: ["upperArms", "forearms"],
  core: ["abs"],
  full_body: ["delts", "pecs", "abs", "upperArms", "forearms", "thighs", "calves"],
};

const MUTED = "fill-zinc-600";
const ACTIVE = "fill-emerald-400";

function Body({ back, active }: { back: boolean; active: Part[] }) {
  const fill = (part: Part) => (active.includes(part) ? ACTIVE : MUTED);
  return (
    <>
      <circle cx="20" cy="5.5" r="4.2" className={MUTED} />
      <rect x="18" y="9.2" width="4" height="2.6" rx="1" className={MUTED} />
      {/* Shoulders */}
      <ellipse cx="11.4" cy="14.8" rx="3.5" ry="3.3" className={fill("delts")} />
      <ellipse cx="28.6" cy="14.8" rx="3.5" ry="3.3" className={fill("delts")} />
      {back ? (
        <>
          {/* Lats and lower back */}
          <path d="M13.4 12.6h6.1v12.2l-2.6-1.4-3.5-4.6z" className={fill("lats")} />
          <path d="M26.6 12.6h-6.1v12.2l2.6-1.4 3.5-4.6z" className={fill("lats")} />
          <rect x="15.6" y="25.2" width="8.8" height="7.6" rx="2.2" className={fill("lowerBack")} />
        </>
      ) : (
        <>
          {/* Chest (rounded at the bottom) and a six-pack */}
          <path d="M13.3 12.6h6.2v7.1c-2.4 1.3-4.9 1.1-6.6-.4-.5-2.2-.4-4.5.4-6.7z" className={fill("pecs")} />
          <path d="M26.7 12.6h-6.2v7.1c2.4 1.3 4.9 1.1 6.6-.4.5-2.2.4-4.5-.4-6.7z" className={fill("pecs")} />
          {[21.6, 25.3, 29].map((y) => (
            <g key={y}>
              <rect x="15.6" y={y} width="4.1" height="3.2" rx="1.2" className={fill("abs")} />
              <rect x="20.3" y={y} width="4.1" height="3.2" rx="1.2" className={fill("abs")} />
            </g>
          ))}
        </>
      )}
      {/* Arms */}
      <rect x="7" y="18.4" width="4.4" height="9.6" rx="2.2" className={fill("upperArms")} />
      <rect x="28.6" y="18.4" width="4.4" height="9.6" rx="2.2" className={fill("upperArms")} />
      <rect x="6.2" y="29" width="4" height="8.8" rx="2" className={fill("forearms")} />
      <rect x="29.8" y="29" width="4" height="8.8" rx="2" className={fill("forearms")} />
      {/* Hips and legs */}
      <rect x="14.6" y="33.8" width="10.8" height="3.4" rx="1.4" className={MUTED} />
      <rect x="14" y="38" width="5.6" height="10.6" rx="2.6" className={fill("thighs")} />
      <rect x="20.4" y="38" width="5.6" height="10.6" rx="2.6" className={fill("thighs")} />
      <rect x="14.5" y="49.6" width="4.6" height="6.2" rx="2.2" className={fill("calves")} />
      <rect x="20.9" y="49.6" width="4.6" height="6.2" rx="2.2" className={fill("calves")} />
    </>
  );
}

interface MuscleIconProps {
  group: MuscleGroup;
  /** Height in pixels; the width follows the body's proportions. */
  size?: number;
  className?: string;
}

export function MuscleIcon({ group, size = 32, className = "" }: MuscleIconProps) {
  return (
    <svg
      viewBox="0 0 40 56"
      height={size}
      width={(size * 40) / 56}
      aria-hidden
      className={`shrink-0 ${className}`}
    >
      {group === "cardio" ? (
        <path
          d="M20 46.5c-1-.9-14.5-10.8-14.5-21.2 0-5.4 4-9.3 8.6-9.3 2.6 0 4.6 1.3 5.9 3.3 1.3-2 3.3-3.3 5.9-3.3 4.6 0 8.6 3.9 8.6 9.3 0 10.4-13.5 20.3-14.5 21.2z"
          className={ACTIVE}
        />
      ) : group === "other" ? (
        <path d="M23.5 8 11 31h8l-2.5 17L29 24.5h-8.2z" className={ACTIVE} />
      ) : (
        <Body back={group === "back"} active={HIGHLIGHT[group] ?? []} />
      )}
    </svg>
  );
}
