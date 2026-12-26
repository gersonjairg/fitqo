"use client";

import { useEffect, useRef, useState } from "react";
import { dayNumber, niceDomain } from "@/lib/body/stats";
import { shortDateLabel } from "@/components/shared/DatePicker";

const HEIGHT = 180;
const PAD = { top: 12, right: 12, bottom: 24, left: 36 };
const LINE = "#34d399"; // emerald-400: passes 3:1 on the zinc-900 card
const SURFACE = "#18181b"; // zinc-900, ring around the markers

export interface ChartPoint {
  date: string;
  value: number;
}

const fmt = (n: number) => n.toLocaleString("es-MX", { maximumFractionDigits: 1 });

/**
 * Line chart for one series over time (weight, or a measurement). Hover, touch
 * or arrow keys move a crosshair that snaps to the nearest entry; the history
 * list below the chart has every value too.
 */
export function WeightChart({ points, unit, label }: { points: ChartPoint[]; unit: string; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const [lo, hi] = niceDomain(points.map((p) => p.value));
  const xs = points.map((p) => dayNumber(p.date));
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const plotW = Math.max(width - PAD.left - PAD.right, 1);
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const x = (d: number) => PAD.left + (x1 === x0 ? plotW / 2 : ((d - x0) / (x1 - x0)) * plotW);
  const y = (v: number) => PAD.top + (1 - (v - lo) / (hi - lo)) * plotH;
  const ticks = [lo, (lo + hi) / 2, hi];
  const path = points.map((p, i) => `${i ? "L" : "M"}${x(xs[i]).toFixed(1)},${y(p.value).toFixed(1)}`).join("");
  const showMarkers = points.length <= 40;

  function nearest(clientX: number) {
    const rect = box.current?.getBoundingClientRect();
    if (!rect || points.length === 0) return;
    const px = clientX - rect.left;
    let best = 0;
    points.forEach((_, i) => {
      if (Math.abs(x(xs[i]) - px) < Math.abs(x(xs[best]) - px)) best = i;
    });
    setActive(best);
  }

  function onKey(event: React.KeyboardEvent) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const step = event.key === "ArrowLeft" ? -1 : 1;
    setActive((a) => Math.min(points.length - 1, Math.max(0, (a ?? points.length - 1) + step)));
  }

  const current = active !== null ? points[active] : null;
  const tipLeft = current ? Math.min(Math.max(x(xs[active!]), 56), width - 56) : 0;

  return (
    <div
      ref={box}
      className="relative touch-pan-y select-none outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 rounded-2xl"
      style={{ height: HEIGHT }}
      tabIndex={0}
      role="img"
      aria-label={`${label}: ${points.length} registros, de ${fmt(points[0]?.value ?? 0)} a ${fmt(points[points.length - 1]?.value ?? 0)} ${unit}. Usa las flechas para recorrerlos.`}
      onPointerMove={(e) => nearest(e.clientX)}
      onPointerDown={(e) => nearest(e.clientX)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
      onKeyDown={onKey}
      onBlur={() => setActive(null)}
    >
      {width > 0 && (
        <svg width={width} height={HEIGHT} aria-hidden>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} stroke="#27272a" strokeWidth={1} />
              <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-zinc-500 text-[10px] tabular-nums">
                {fmt(t)}
              </text>
            </g>
          ))}
          {points.length > 0 && (
            <>
              <text x={PAD.left} y={HEIGHT - 6} className="fill-zinc-500 text-[10px]">
                {shortDateLabel(points[0].date)}
              </text>
              {points.length > 1 && (
                <text x={width - PAD.right} y={HEIGHT - 6} textAnchor="end" className="fill-zinc-500 text-[10px]">
                  {shortDateLabel(points[points.length - 1].date)}
                </text>
              )}
            </>
          )}
          {current && (
            <line x1={x(xs[active!])} x2={x(xs[active!])} y1={PAD.top} y2={HEIGHT - PAD.bottom} stroke="#52525b" strokeWidth={1} />
          )}
          <path d={path} fill="none" stroke={LINE} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {points.map((p, i) =>
            showMarkers || i === active || i === points.length - 1 ? (
              <circle
                key={p.date}
                cx={x(xs[i])}
                cy={y(p.value)}
                r={i === active ? 5.5 : 4}
                fill={LINE}
                stroke={SURFACE}
                strokeWidth={2}
              />
            ) : null,
          )}
        </svg>
      )}
      {current && (
        <div
          className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-xl border border-zinc-700 bg-zinc-800/95 px-2.5 py-1.5 text-center shadow-lg"
          style={{ left: tipLeft }}
          role="status"
        >
          <span className="block text-sm font-bold text-zinc-50 tabular-nums">
            {fmt(current.value)} {unit}
          </span>
          <span className="block text-[11px] text-zinc-400">{shortDateLabel(current.date)}</span>
        </div>
      )}
    </div>
  );
}

/** Tiny trend line for a measurement tile (no axes; values are in the tile and history). */
export function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const W = 72;
  const H = 24;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo || 1;
  const d = values
    .map((v, i) => `${i ? "L" : "M"}${((i / (values.length - 1)) * (W - 4) + 2).toFixed(1)},${(H - 2 - ((v - lo) / span) * (H - 4)).toFixed(1)}`)
    .join("");
  return (
    <svg width={W} height={H} aria-hidden className="shrink-0">
      <path d={d} fill="none" stroke={LINE} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
