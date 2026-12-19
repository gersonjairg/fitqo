"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // TODO: Connect to Cognito authentication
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
            placeholder="you@example.com"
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

        <Button
          type="submit"
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-2xl min-h-[52px] text-sm transition-colors shadow-sm"
        >
          Iniciar sesión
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
