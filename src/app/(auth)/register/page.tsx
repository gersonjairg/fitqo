"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  autoSignIn,
  confirmSignUp,
  resendSignUpCode,
  signUp,
} from "aws-amplify/auth";
import { Button } from "@/components/ui/button";
import { getAuthErrorMessage } from "@/lib/auth/errors";
import "@/lib/amplify-config";

const INPUT_CLASS =
  "w-full rounded-2xl bg-zinc-900 border border-zinc-800/60 text-white placeholder-zinc-500 px-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition";

const BUTTON_CLASS =
  "w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-2xl min-h-[52px] text-sm transition-colors shadow-sm";

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterFlow />
    </Suspense>
  );
}

function RegisterFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Coming from login with an unconfirmed account: jump straight to the code step.
  const pendingEmail = searchParams.get("confirm");

  const [name, setName] = useState("");
  const [email, setEmail] = useState(pendingEmail ?? "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"form" | "confirm">(
    pendingEmail ? "confirm" : "form"
  );
  // autoSignIn only works in the same session that called signUp.
  const [canAutoSignIn, setCanAutoSignIn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const username = email.trim().toLowerCase();

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    try {
      const { nextStep } = await signUp({
        username,
        password,
        options: {
          userAttributes: { email: username, name: name.trim() },
          autoSignIn: true,
        },
      });

      if (nextStep.signUpStep === "CONFIRM_SIGN_UP") {
        setCanAutoSignIn(true);
        setStep("confirm");
      } else if (nextStep.signUpStep === "COMPLETE_AUTO_SIGN_IN") {
        await autoSignIn();
        router.replace("/onboarding");
      }
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      const { nextStep } = await confirmSignUp({
        username,
        confirmationCode: code.trim(),
      });

      if (canAutoSignIn && nextStep.signUpStep === "COMPLETE_AUTO_SIGN_IN") {
        const { isSignedIn } = await autoSignIn();
        if (isSignedIn) {
          router.replace("/onboarding");
          return;
        }
      }
      // Confirmed but no session (e.g. came from login): ask to sign in again.
      router.replace("/login?verified=1");
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    setInfo(null);
    try {
      await resendSignUpCode({ username });
      setInfo("Te enviamos un nuevo código.");
    } catch (err) {
      setError(getAuthErrorMessage(err));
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
        <h1 className="mt-2 text-xl font-semibold text-white">
          {step === "form" ? "Crea tu cuenta" : "Verifica tu correo"}
        </h1>
        {step === "confirm" && (
          <p className="mt-2 text-sm text-zinc-400">
            Ingresa el código que enviamos a{" "}
            <span className="text-zinc-200">{username}</span>
          </p>
        )}
      </div>

      {step === "form" ? (
        <form onSubmit={handleSignUp} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="name" className="block text-sm font-medium text-zinc-300">
              Nombre
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={INPUT_CLASS}
              placeholder="Tu nombre"
            />
          </div>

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
              className={INPUT_CLASS}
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
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={INPUT_CLASS}
              placeholder="••••••••"
            />
            <p className="text-xs text-zinc-500">
              Mínimo 8 caracteres, con mayúsculas, minúsculas, números y símbolos.
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="confirm-password" className="block text-sm font-medium text-zinc-300">
              Confirmar contraseña
            </label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={INPUT_CLASS}
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-400 text-center">
              {error}
            </p>
          )}

          <Button type="submit" disabled={loading} className={BUTTON_CLASS}>
            {loading ? "Creando cuenta…" : "Crear cuenta"}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleConfirm} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="code" className="block text-sm font-medium text-zinc-300">
              Código de verificación
            </label>
            <input
              id="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              className={`${INPUT_CLASS} text-center tracking-[0.5em] text-lg`}
              placeholder="000000"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-400 text-center">
              {error}
            </p>
          )}
          {info && <p className="text-sm text-emerald-400 text-center">{info}</p>}

          <Button type="submit" disabled={loading} className={BUTTON_CLASS}>
            {loading ? "Verificando…" : "Verificar"}
          </Button>

          <button
            type="button"
            onClick={handleResend}
            className="w-full text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            Reenviar código
          </button>
        </form>
      )}

      <p className="mt-5 text-center text-sm text-zinc-500">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="text-emerald-400 hover:text-emerald-300 transition-colors">
          Iniciar sesión
        </Link>
      </p>
    </motion.div>
  );
}
