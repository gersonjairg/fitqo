"use client";

import { usePathname } from "next/navigation";
import { BottomTabBar } from "@/components/shared/BottomTabBar";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-zinc-950 text-zinc-50 flex flex-col">
      <main className="flex-1 pb-20 safe-bottom">
        {children}
      </main>
      <BottomTabBar />
    </div>
  );
}
