import Link from "next/link";
import { SessionCta } from "@/components/landing/SessionCta";
import { StandaloneRedirect } from "@/components/landing/StandaloneRedirect";

const navLinks = [
  { href: "#funciones", label: "Funciones" },
  { href: "#como-funciona", label: "Cómo funciona" },
  { href: "#instalar", label: "Instalar" },
  { href: "#preguntas", label: "Preguntas" },
];

function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-black tracking-tight ${className}`}>
      <span className="text-zinc-50">fit</span>
      <span className="text-emerald-400">qo</span>
    </span>
  );
}

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col bg-zinc-950 text-zinc-50">
      <StandaloneRedirect />

      <header className="sticky top-0 z-50 border-b border-zinc-800/60 bg-zinc-950/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" aria-label="Fitqo, inicio">
            <Wordmark className="text-2xl" />
          </Link>

          <nav aria-label="Secciones" className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-zinc-400 transition-colors hover:text-zinc-50"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <SessionCta />
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-zinc-800/60">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-2">
            <Wordmark className="text-xl" />
            <p className="max-w-sm text-xs leading-relaxed text-zinc-500">
              Fitqo ofrece estimaciones con fines informativos y no sustituye el consejo de un
              médico o nutricionista.
            </p>
          </div>
          <div className="flex flex-col gap-2 text-sm text-zinc-500 md:items-end">
            <Link href="/login" className="transition-colors hover:text-zinc-50">
              Iniciar sesión
            </Link>
            <p>© 2026 Fitqo</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
