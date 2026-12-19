"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { signIn, signOut } from "aws-amplify/auth";
import { Button } from "@/components/ui/button";
import { getAuthErrorMessage } from "@/lib/auth/errors";
import "@/lib/amplify-config";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const verified = useSearchParams().get("verified") === "1";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const username = email.trim().toLowerCase();

    try {
      let result;
      try {
        result = await signIn({ username, password });
      } catch (err) {
        // A stale session blocks a new sign-in: clear it and retry once.
        if ((err as { name?: string })?.name !== "UserAlreadyAuthenticatedException") throw err;
        await signOut();
        result = await signIn({ username, password });
      }

      if (result.nextStep.signInStep === "CONFIRM_SIGN_UP") {
        router.push(`/register?confirm=${encodeURIComponent(username)}`);
        return;
      }
      if (result.isSignedIn) {
        router.replace("/dashboard");
        return;
      }
      setError("No se pudo completar el inicio de sesión.");
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="bg-zinc-900/50 backdrop-blur border border-zinc-800/60 rounded-3xl p-6 shadow-xl shadow-black/20"
    >
      <div className="mb-6 text-center">
        <span className="text-2xl font-bold text-emerald-500 tracking-tight">
          Fitqo
        </span>
        <h1 className="mt-2 text-xl font-semibold text-white">Bienvenido de nuevo</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-sm font-medium text-zinc-300">
            Correo electrónico
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-2xl bg-zinc-900 border border-zinc-800/60 text-white placeholder-zinc-500 px-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            placeholder="tu@correo.com"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className="block text-sm font-medium text-zinc-300">
            Contraseña
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-2xl bg-zinc-900 border border-zinc-800/60 text-white placeholder-zinc-500 px-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            placeholder="••••••••"
          />
        </div>

        {verified && !error && (
          <p className="text-sm text-emerald-400 text-center">
            Correo verificado. Ya puedes iniciar sesión.
          </p>
        )}

        {error && (
          <p role="alert" className="text-sm text-red-400 text-center">
            {error}
          </p>
        )}

        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-2xl min-h-[52px] text-sm transition-colors shadow-sm"
        >
          {loading ? "Ingresando…" : "Iniciar sesión"}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-zinc-500">
        ¿No tienes cuenta?{" "}
        <Link href="/register" className="text-emerald-400 hover:text-emerald-300 transition-colors">
          Crear cuenta
        </Link>
      </p>
    </motion.div>
  );
}
