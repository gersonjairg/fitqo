"use client";

import { BottomTabBar } from "@/components/shared/BottomTabBar";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { SideNav } from "@/components/shared/SideNav";
// Configures Amplify for the app only: the public landing doesn't load it.
import "@/lib/amplify-config";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
    <div className="min-h-dvh bg-zinc-950 text-zinc-50 flex flex-col">
      <SideNav />
      {/* Mobile: a single column above the tab bar. Desktop: beside the
          sidebar; each page sets its own width (wide dashboard, narrow forms). */}
      <main className="mx-auto w-full max-w-lg flex-1 pb-20 safe-bottom lg:max-w-none lg:pb-0 lg:pl-64">
        {children}
      </main>
      <BottomTabBar />
    </div>
    </AuthGuard>
  );
}
