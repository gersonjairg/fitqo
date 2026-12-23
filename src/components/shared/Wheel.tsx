"use client";

import { useLayoutEffect, useRef } from "react";

export const WHEEL_ITEM = 40; // px, matches h-10
export const WHEEL_VISIBLE = 5;
const ITEM = WHEEL_ITEM;
const VISIBLE = WHEEL_VISIBLE;

/**
 * iOS-style scroll wheel: scroll (or tap) an item into the middle band to pick
 * it. Uses native scroll snapping, so it feels right on touch screens. Put
 * the wheels inside <WheelGroup>, which draws the shared selection band.
 */
export function Wheel<T>({
  items,
  index,
  onIndex,
  label,
  render,
  isDisabled,
}: {
  items: readonly T[];
  index: number;
  onIndex: (index: number) => void;
  label: string;
  render: (item: T) => string;
  isDisabled?: (item: T) => boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  // Start on the current value (the wheel mounts each time the sheet opens).
  useLayoutEffect(() => {
    if (ref.current) ref.current.scrollTop = index * ITEM;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on mount
  }, []);

  // Report the item in the band on every scroll event, not after it settles:
  // a debounced update could miss the last move when "Listo" is tapped right
  // after scrolling (or while iOS momentum is still running).
  function onScroll() {
    const el = ref.current;
    if (!el) return;
    const i = Math.min(items.length - 1, Math.max(0, Math.round(el.scrollTop / ITEM)));
    if (i !== index) onIndex(i);
  }

  return (
    <div className="relative flex-1" style={{ height: ITEM * VISIBLE }}>
      <div
        ref={ref}
        onScroll={onScroll}
        role="listbox"
        aria-label={label}
        className="relative h-full overflow-y-scroll overscroll-contain snap-y snap-mandatory scrollbar-none [mask-image:linear-gradient(to_bottom,transparent,black_35%,black_65%,transparent)]"
        style={{ paddingBlock: ITEM * 2 }}
      >
        {items.map((item, i) => {
          const selected = i === index;
          const disabled = isDisabled?.(item) ?? false;
          return (
            <button
              key={i}
              type="button"
              role="option"
              aria-selected={selected}
              aria-disabled={disabled || undefined}
              tabIndex={selected ? 0 : -1}
              onClick={() => ref.current?.scrollTo({ top: i * ITEM, behavior: "smooth" })}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                  e.preventDefault();
                  const next = Math.min(items.length - 1, Math.max(0, i + (e.key === "ArrowDown" ? 1 : -1)));
                  ref.current?.scrollTo({ top: next * ITEM, behavior: "smooth" });
                }
              }}
              className={`flex h-10 w-full snap-center items-center justify-center text-xl tabular-nums transition-colors ${
                disabled ? "text-zinc-700" : selected ? "font-semibold text-zinc-50" : "text-zinc-500"
              }`}
            >
              {render(item)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Side-by-side wheels with one selection band across them, as on iOS. */
export function WheelGroup({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex items-stretch">
      <div
        className="pointer-events-none absolute inset-x-0 rounded-xl bg-zinc-800/80"
        style={{ top: ITEM * 2, height: ITEM }}
        aria-hidden
      />
      {children}
    </div>
  );
}
