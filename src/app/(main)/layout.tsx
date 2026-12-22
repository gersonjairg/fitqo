"use client";

import { BottomTabBar } from "@/components/shared/BottomTabBar";
import { AuthGuard } from "@/components/shared/AuthGuard";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
    <div className="min-h-dvh bg-zinc-950 text-zinc-50 flex flex-col">
      {/* Desktop, stage 1: the app stays a centered mobile column. */}
      <main className="mx-auto w-full max-w-lg flex-1 pb-20 safe-bottom">
        {children}
      </main>
      <BottomTabBar />
    </div>
    </AuthGuard>
  );
}
