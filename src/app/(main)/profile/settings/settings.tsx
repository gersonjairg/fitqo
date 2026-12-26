"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { MealHeader } from "@/components/meals/MealFoods";
import { Emoji } from "@/components/shared/Emoji";
import { SecurityCard } from "@/components/profile/SecurityCard";
import { LinkedAccountsCard } from "@/components/profile/LinkedAccountsCard";
import { signOutAndReset } from "@/lib/auth/sign-out";

const LINKS = [
  { href: "/profile/products", emoji: "📦", label: "Mis productos", detail: "Empacados guardados desde su tabla nutricional" },
  { href: "/onboarding?edit=1", emoji: "📝", label: "Repetir el cuestionario", detail: "Responde de nuevo todas las preguntas" },
  { href: "/privacidad", emoji: "🛡️", label: "Privacidad", detail: "Qué datos guardamos y cómo se usa la IA" },
] as const;

/** Settings: everything that isn't the user's data or plan (account, security, links, sign-out). */
export default function SettingsScreen() {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    setSignOutError(null);
    try {
      await signOutAndReset();
    } catch {
      setSignOutError("No pudimos cerrar tu sesión. Inténtalo de nuevo.");
      setSigningOut(false);
    }
  }

  return (
    <div className="min-h-dvh bg-zinc-950">
      <div className="mx-auto max-w-lg pb-8">
        <MealHeader title="Ajustes" onBack={() => router.push("/profile")} />
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col gap-5 px-4"
        >
          <nav className="flex flex-col overflow-hidden rounded-3xl border border-zinc-800/60 bg-zinc-900">
            {LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 border-b border-zinc-800/60 px-4 py-3.5 last:border-0 hover:bg-zinc-800/40"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-zinc-800/80" aria-hidden>
                  <Emoji emoji={item.emoji} size={24} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-zinc-100">{item.label}</span>
                  <span className="block text-xs text-zinc-500">{item.detail}</span>
                </span>
                <ChevronRight size={16} className="shrink-0 text-zinc-600" aria-hidden />
              </Link>
            ))}
          </nav>

          <SecurityCard />
          <LinkedAccountsCard />

          {/* Desktop: sign-out lives in the sidebar (SideNav). */}
          <div className="flex flex-col gap-2 lg:hidden">
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="flex items-center justify-center gap-2 rounded-2xl border border-zinc-800/60 bg-zinc-900 py-4 text-base font-semibold text-red-400 shadow-sm transition-colors active:bg-zinc-800 disabled:opacity-60"
            >
              <Emoji emoji="🚪" size={22} />
              {signingOut ? "Cerrando sesión…" : "Cerrar sesión"}
            </button>
            {signOutError && <p className="text-center text-sm text-red-400">{signOutError}</p>}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
