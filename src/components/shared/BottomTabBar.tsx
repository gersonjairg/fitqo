"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Tab definitions with Spanish labels and their routes (also used by SideNav)
export function isTabActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(href + "/");
}

interface Tab {
  label: string;
  href: string;
  /** "Comida": the prominent center button (the main action in SideNav). */
  isCenter?: boolean;
  icon: (active: boolean) => React.ReactNode;
}

export const tabs: Tab[] = [
  {
    label: "Inicio",
    href: "/dashboard",
    icon: (active: boolean) => (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* House shape */}
        <path
          d="M3 10.5L12 3L21 10.5V20C21 20.552 20.552 21 20 21H15V15H9V21H4C3.448 21 3 20.552 3 20V10.5Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={active ? "currentColor" : "none"}
          fillOpacity={active ? 0.15 : 0}
        />
        <path
          d="M3 10.5L12 3L21 10.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: "Gym",
    href: "/workouts",
    icon: (active: boolean) => (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Dumbbell shape */}
        <rect x="2" y="10.5" width="3" height="3" rx="1" stroke="currentColor" strokeWidth="1.75" fill={active ? "currentColor" : "none"} fillOpacity={active ? 0.2 : 0} />
        <rect x="19" y="10.5" width="3" height="3" rx="1" stroke="currentColor" strokeWidth="1.75" fill={active ? "currentColor" : "none"} fillOpacity={active ? 0.2 : 0} />
        <rect x="5" y="8.5" width="3" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75" fill={active ? "currentColor" : "none"} fillOpacity={active ? 0.2 : 0} />
        <rect x="16" y="8.5" width="3" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75" fill={active ? "currentColor" : "none"} fillOpacity={active ? 0.2 : 0} />
        <line x1="8" y1="12" x2="16" y2="12" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      </svg>
    ),
  },
  // Center tab — rendered separately as a prominent emerald button
  {
    label: "Comida",
    href: "/meals",
    isCenter: true,
    icon: () => (
      <svg
        width="26"
        height="26"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Camera shape */}
        <path
          d="M9 3H15L17 6H21C21.552 6 22 6.448 22 7V19C22 19.552 21.552 20 21 20H3C2.448 20 2 19.552 2 19V7C2 6.448 2.448 6 3 6H7L9 3Z"
          stroke="white"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <circle cx="12" cy="13" r="3.5" stroke="white" strokeWidth="1.75" />
        <circle cx="18.5" cy="9" r="1" fill="white" />
      </svg>
    ),
  },
  {
    label: "Progreso",
    href: "/progress",
    icon: (active: boolean) => (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Bar chart shape */}
        <rect x="3" y="12" width="4" height="9" rx="1" stroke="currentColor" strokeWidth="1.75" fill={active ? "currentColor" : "none"} fillOpacity={active ? 0.2 : 0} />
        <rect x="10" y="7" width="4" height="14" rx="1" stroke="currentColor" strokeWidth="1.75" fill={active ? "currentColor" : "none"} fillOpacity={active ? 0.2 : 0} />
        <rect x="17" y="3" width="4" height="18" rx="1" stroke="currentColor" strokeWidth="1.75" fill={active ? "currentColor" : "none"} fillOpacity={active ? 0.2 : 0} />
      </svg>
    ),
  },
  {
    label: "Perfil",
    href: "/profile",
    icon: (active: boolean) => (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Person circle shape */}
        <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.75" fill={active ? "currentColor" : "none"} fillOpacity={active ? 0.2 : 0} />
        <path
          d="M4 20C4 16.686 7.582 14 12 14C16.418 14 20 16.686 20 20"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

/** Mobile and tablet navigation; SideNav replaces it on desktop (lg). */
export function BottomTabBar() {
  const pathname = usePathname();

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-zinc-950/90 backdrop-blur-xl border-t border-zinc-800/60 pb-[env(safe-area-inset-bottom)]"
      aria-label="Navegación principal"
    >
      <div className="mx-auto flex max-w-lg items-end justify-around px-2 pt-2 pb-1">
        {tabs.map((tab) => {
          const isActive = isTabActive(pathname, tab.href);

          // Center (Comida) tab — prominent emerald floating button
          if (tab.isCenter) {
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className="flex flex-col items-center gap-1 -mt-5"
                aria-label={tab.label}
                aria-current={isActive ? "page" : undefined}
              >
                <span
                  className={[
                    "flex items-center justify-center w-14 h-14 rounded-full shadow-lg shadow-emerald-500/30 transition-all duration-200",
                    isActive
                      ? "bg-emerald-400 scale-105"
                      : "bg-emerald-500 active:scale-95",
                  ].join(" ")}
                >
                  {tab.icon(isActive)}
                </span>
                <span
                  className={[
                    "text-[10px] font-medium transition-colors duration-200",
                    isActive ? "text-emerald-400" : "text-zinc-500",
                  ].join(" ")}
                >
                  {tab.label}
                </span>
              </Link>
            );
          }

          // Regular tabs
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className="flex flex-col items-center gap-1 px-2 py-1 min-w-[52px]"
              aria-label={tab.label}
              aria-current={isActive ? "page" : undefined}
            >
              <span
                className={[
                  "transition-all duration-200",
                  isActive ? "text-emerald-400 scale-110" : "text-zinc-500 active:scale-90",
                ].join(" ")}
              >
                {tab.icon(isActive)}
              </span>
              <span
                className={[
                  "text-[10px] font-medium transition-colors duration-200",
                  isActive ? "text-emerald-400" : "text-zinc-500",
                ].join(" ")}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
