"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isTabActive, tabs } from "./BottomTabBar";
import { Wordmark } from "./Wordmark";

/** Desktop (lg+) navigation: a fixed sidebar in place of the bottom tab bar. */
export function SideNav() {
  const pathname = usePathname();
  const logMeal = tabs.find((tab) => tab.isCenter);
  const links = tabs.filter((tab) => !tab.isCenter);

  return (
    <aside
      className="hidden lg:flex fixed inset-y-0 left-0 z-40 w-64 flex-col gap-8 border-r border-zinc-800/60 bg-zinc-950 px-4 py-8"
      aria-label="Navegación principal"
    >
      <Link href="/dashboard" aria-label="Fitqo, inicio" className="px-3">
        <Wordmark className="text-2xl" />
      </Link>

      {logMeal && (
        <Link
          href={logMeal.href}
          aria-current={isTabActive(pathname, logMeal.href) ? "page" : undefined}
          className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400 active:scale-[0.98] [&_path]:stroke-zinc-950 [&_circle]:stroke-zinc-950 [&_circle[fill]]:fill-zinc-950"
        >
          <span className="[&_svg]:h-5 [&_svg]:w-5">{logMeal.icon(false)}</span>
          Registrar comida
        </Link>
      )}

      <nav className="flex flex-col gap-1">
        {links.map((tab) => {
          const active = isTabActive(pathname, tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={[
                "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition-colors",
                active
                  ? "bg-zinc-900 text-emerald-400"
                  : "text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-100",
              ].join(" ")}
            >
              {tab.icon(active)}
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
