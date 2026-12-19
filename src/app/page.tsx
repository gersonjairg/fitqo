"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"

const features = [
  {
    icon: "📸",
    title: "Macros con IA",
    description: "Toma una foto de tu comida y obtén los macros al instante con Gemini AI.",
  },
  {
    icon: "🔥",
    title: "Rachas de entreno",
    description: "Construye disciplina registrando cada sesión y viendo crecer tu racha.",
  },
  {
    icon: "📈",
    title: "Progreso corporal",
    description: "Registra peso, medidas y fotos para ver tu transformación en el tiempo.",
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.4,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" as const },
  },
}

const heroVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" as const },
  },
}

export default function LandingPage() {
  return (
    <div className="min-h-dvh bg-zinc-950 text-zinc-50 flex flex-col">
      {/* Background gradient glow */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 h-[480px] w-[480px] rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[320px] w-[320px] rounded-full bg-emerald-700/10 blur-[100px]" />
      </div>

      {/* Page content */}
      <main className="relative flex flex-1 flex-col items-center justify-center px-6 py-16 w-full max-w-md mx-auto gap-12">

        {/* Hero section */}
        <motion.section
          className="flex flex-col items-center text-center gap-5"
          initial="hidden"
          animate="visible"
          variants={heroVariants}
        >
          {/* Logo badge */}
          <motion.div
            className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold tracking-widest text-emerald-400 uppercase"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            ✦ Tu sistema fitness
          </motion.div>

          {/* Wordmark */}
          <motion.h1
            className="text-6xl font-black tracking-tight leading-none"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <span className="text-zinc-50">fit</span>
            <span className="text-emerald-400">qo</span>
          </motion.h1>

          {/* Tagline */}
          <motion.p
            className="text-2xl font-semibold tracking-tight text-zinc-200"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            Captura. Registra. Conquista.
          </motion.p>

          {/* Description */}
          <motion.p
            className="text-base leading-relaxed text-zinc-400 max-w-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            Tracking de macros con IA, registro de entrenos y motivación por rachas — todo en un solo lugar.
          </motion.p>
        </motion.section>

        {/* Feature cards */}
        <motion.section
          className="w-full flex flex-col gap-3"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              variants={itemVariants}
              className="group flex items-start gap-4 rounded-3xl border border-zinc-800/60 bg-zinc-900/60 p-4 backdrop-blur-sm transition-colors duration-200 hover:border-emerald-500/40 hover:bg-zinc-900 shadow-sm"
            >
              <span
                className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 text-2xl"
                aria-hidden
              >
                {feature.icon}
              </span>
              <div className="flex flex-col gap-0.5">
                <h3 className="text-sm font-semibold text-zinc-100">
                  {feature.title}
                </h3>
                <p className="text-sm leading-relaxed text-zinc-500">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.section>

        {/* CTA section */}
        <motion.section
          className="w-full flex flex-col items-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.85 }}
        >
          <Link
            href="/register"
            className="flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-emerald-500 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 active:bg-emerald-600 transition-colors duration-150 shadow-sm"
          >
            Comenzar
          </Link>

          <p className="text-sm text-zinc-500">
            ¿Ya tienes cuenta?{" "}
            <Link
              href="/login"
              className="font-medium text-emerald-400 underline-offset-4 hover:underline transition-colors"
            >
              Iniciar sesión
            </Link>
          </p>
        </motion.section>
      </main>
    </div>
  )
}
