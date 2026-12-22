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

const GITHUB_USER = "gersonjairg";

/**
 * "Created by" credit. github.com/<user>.png always redirects to the current
 * GitHub avatar, so a new profile photo shows up here without a redeploy.
 */
function DeveloperCard() {
  return (
    <a
      href={`https://github.com/${GITHUB_USER}`}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center gap-3 self-start rounded-2xl border border-zinc-800/60 bg-zinc-900/60 py-2.5 pl-2.5 pr-5 transition-colors hover:border-emerald-500/40 md:self-auto"
    >
      {/* Plain <img>: a remote avatar that must stay live, not optimized at build time. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://github.com/${GITHUB_USER}.png?size=96`}
        alt="Foto de Gerson Guerrero"
        width={44}
        height={44}
        loading="lazy"
        className="h-11 w-11 rounded-full bg-zinc-800 ring-2 ring-emerald-500/40"
      />
      <div className="flex flex-col">
        <span className="text-[11px] font-medium uppercase tracking-widest text-zinc-500">
          Creado por
        </span>
        <span className="text-sm font-bold text-zinc-100">Gerson Guerrero</span>
        <span className="flex items-center gap-1 text-xs text-zinc-500 transition-colors group-hover:text-emerald-400">
          <svg viewBox="0 0 16 16" className="h-3 w-3" fill="currentColor" aria-hidden>
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
          </svg>
          @{GITHUB_USER}
        </span>
      </div>
    </a>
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
          <DeveloperCard />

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
