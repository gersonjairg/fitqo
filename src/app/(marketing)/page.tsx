import type { Metadata } from "next";
import Link from "next/link";
import {
  Camera,
  Check,
  ChevronDown,
  Dumbbell,
  EllipsisVertical,
  Flame,
  Gauge,
  ScanLine,
  Share,
  Sparkles,
  SquarePlus,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { PhoneMockup } from "@/components/landing/PhoneMockup";
import { InstallQr } from "@/components/landing/InstallQr";
import { Reveal } from "@/components/landing/Reveal";
import { StandaloneRedirect } from "@/components/landing/StandaloneRedirect";
import { Emoji } from "@/components/shared/Emoji";

export const metadata: Metadata = {
  title: "Fitqo: cuenta calorías y macros con una foto",
  description:
    "Toma una foto de tu comida y la IA calcula tus calorías y macros en segundos. Registra tus entrenos, mantén tu racha y ve tu progreso. Gratis, sin contraseña y sin App Store.",
  openGraph: {
    title: "Fitqo: cuenta calorías y macros con una foto",
    description:
      "Una foto de tu plato y la IA hace las cuentas. Tú solo pones la constancia.",
    locale: "es_MX",
    type: "website",
  },
};

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

const features = [
  {
    icon: Camera,
    title: "Macros con IA",
    description:
      "Toma una foto de tu plato y obtén calorías, proteína, carbohidratos y grasas en segundos.",
  },
  {
    icon: Target,
    title: "Un plan a tu medida",
    description:
      "Calculamos tus calorías y macros diarios según tu cuerpo, tu actividad y tu objetivo.",
  },
  {
    icon: Dumbbell,
    title: "Registro de entrenos",
    description:
      "Ejercicios, series, repeticiones y peso. Rápido de anotar, incluso entre serie y serie.",
  },
  {
    icon: Flame,
    title: "Rachas que motivan",
    description:
      "Cada día que registras suma a tu racha. Cuando la ves crecer, ya no quieres romperla.",
  },
  {
    icon: TrendingUp,
    title: "Progreso que se ve",
    description: "Peso, medidas y fotos para comparar tu antes y después, semana a semana.",
  },
  {
    icon: Gauge,
    title: "Ajuste inteligente",
    description:
      "Cada pocas semanas Fitqo revisa tu avance real y te sugiere ajustar tus calorías. Tú decides si aplicarlo.",
  },
];

const aiPoints = [
  "Detecta varios alimentos en un mismo plato",
  "Estima la porción de cada uno en gramos",
  "Calcula calorías y macros al instante",
  "Tú tienes la última palabra: corrige porciones o macros cuando quieras",
];

const steps = [
  {
    title: "Cuéntanos de ti",
    description:
      "Responde unas preguntas rápidas sobre tu cuerpo, tu actividad y tu meta. Fitqo arma tu plan diario.",
  },
  {
    title: "Fotografía tu comida",
    description:
      "La IA identifica los alimentos y suma tus macros. Revisa, ajusta si hace falta y guarda.",
  },
  {
    title: "Entrena y no rompas la racha",
    description:
      "Registra tus sesiones, mira tu progreso y deja que Fitqo ajuste tu plan con tus resultados.",
  },
];

const outcomes = [
  {
    icon: Zap,
    title: "Segundos, no minutos",
    description:
      "Registrar una comida es tomar una foto, no buscar cada ingrediente en una base de datos.",
  },
  {
    icon: Flame,
    title: "Constancia que se ve",
    description:
      "Tu racha y tus gráficas te recuerdan cada día por qué empezaste. La disciplina se vuelve hábito.",
  },
  {
    icon: Target,
    title: "Cero adivinanzas",
    description:
      "Sabes cuánto comer cada día para tu meta, sin dietas genéricas ni cálculos a ojo.",
  },
];

const faqs = [
  {
    q: "¿Fitqo es gratis?",
    a: "Sí. Todas las funciones actuales son gratis y no te pedimos tarjeta.",
  },
  {
    q: "¿Sirve si soy principiante?",
    a: "Sí. No necesitas saber de nutrición: respondes unas preguntas y Fitqo calcula tus calorías y macros por ti.",
  },
  {
    q: "¿Tengo que descargar algo de la App Store?",
    a: "No. Fitqo es una app web que se instala desde el navegador en segundos y funciona como cualquier app de tu teléfono, con su propio ícono y a pantalla completa.",
  },
  {
    q: "¿Qué tan precisa es la IA?",
    a: "La IA da una estimación a partir de la foto, suficiente para llevar un buen control día a día. Si algo no cuadra, puedes corregir la porción o los macros antes de guardar.",
  },
  {
    q: "¿Necesito una contraseña?",
    a: "No. Entras con un código que te enviamos por correo, con Google o Facebook, o con Face ID y huella digital.",
  },
  {
    q: "¿Quién puede ver mis datos?",
    a: "Solo tú. Tus comidas, entrenos y medidas están ligados a tu cuenta y nadie más puede consultarlos.",
  },
];

// ---------------------------------------------------------------------------
// Building blocks
// ---------------------------------------------------------------------------

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
      <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
        {eyebrow}
      </span>
      <h2 className="text-3xl font-black tracking-tight text-balance sm:text-4xl">{title}</h2>
      {description && (
        <p className="text-base leading-relaxed text-pretty text-zinc-400">{description}</p>
      )}
    </div>
  );
}

function PrimaryCta({
  children = "Crear mi plan gratis",
  className = "",
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href="/login"
      className={`inline-flex min-h-[52px] items-center justify-center rounded-2xl bg-emerald-500 px-8 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/20 transition-colors hover:bg-emerald-400 active:bg-emerald-600 ${className}`}
    >
      {children}
    </Link>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function LandingPage() {
  return (
    <>
      {/* Installed app: skip the landing (only here, so /privacidad still opens). */}
      <StandaloneRedirect />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[120px] lg:left-1/4" />
        </div>

        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-12 sm:px-8 lg:grid-cols-2 lg:gap-8 lg:pb-28 lg:pt-20">
          <div className="flex flex-col items-center gap-6 text-center animate-in fade-in slide-in-from-bottom-4 duration-700 lg:items-start lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" />
              Fitness impulsado por IA
            </span>

            <h1 className="text-4xl font-black leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Toma una foto. <span className="text-emerald-400">Olvídate de contar calorías.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-pretty text-zinc-400 sm:text-lg">
              La IA calcula los macros de cada comida, tú registras tu entreno y Fitqo ajusta tu
              plan con tus resultados reales. Tú solo pones la constancia.
            </p>

            <div className="flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row">
              <PrimaryCta className="w-full sm:w-auto" />
              <a
                href="#como-funciona"
                className="inline-flex min-h-[52px] w-full items-center justify-center rounded-2xl border border-zinc-800 px-8 text-sm font-semibold text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-900 sm:w-auto"
              >
                Ver cómo funciona
              </a>
            </div>

            <p className="flex items-center gap-2 text-xs text-zinc-500">
              <Check className="h-3.5 w-3.5 text-emerald-400" strokeWidth={3} />
              Gratis · Sin contraseña · Sin App Store
            </p>
          </div>

          <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <PhoneMockup />
          </div>
        </div>
      </section>

      {/* AI spotlight */}
      <section id="ia" className="scroll-mt-20 border-t border-zinc-800/60 bg-zinc-900/30">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-28">
          <Reveal className="order-2 lg:order-1">
            <div className="relative mx-auto max-w-md rounded-3xl border border-zinc-800 bg-zinc-950 p-5 shadow-xl">
              <div className="relative flex h-48 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-200/20 via-orange-300/10 to-emerald-400/20 text-7xl">
                <span className="flex gap-1" aria-hidden>
                  <Emoji emoji="🥑" size={72} />
                  <Emoji emoji="🍳" size={72} />
                  <Emoji emoji="🍞" size={72} />
                </span>
                <ScanLine
                  aria-hidden
                  className="absolute inset-0 m-auto h-40 w-40 text-emerald-400/60"
                  strokeWidth={1}
                />
              </div>
              <ul className="mt-4 flex flex-col gap-2">
                {[
                  ["Aguacate", "70 g", "112 kcal"],
                  ["Huevos revueltos", "120 g", "178 kcal"],
                  ["Pan integral", "60 g", "148 kcal"],
                ].map(([name, grams, kcal]) => (
                  <li
                    key={name}
                    className="flex items-center justify-between rounded-2xl bg-zinc-900 px-4 py-3 text-sm"
                  >
                    <span className="font-semibold text-zinc-100">{name}</span>
                    <span className="text-zinc-500">
                      {grams} · <span className="text-zinc-300">{kcal}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-center text-[11px] text-zinc-600">Ejemplo ilustrativo</p>
            </div>
          </Reveal>

          <Reveal className="order-1 flex flex-col gap-6 lg:order-2" delay={0.1}>
            <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
              Inteligencia artificial
            </span>
            <h2 className="text-3xl font-black tracking-tight text-balance sm:text-4xl">
              Tu plato, analizado en segundos
            </h2>
            <p className="text-base leading-relaxed text-pretty text-zinc-400">
              Pesar, buscar y anotar cada ingrediente cansa a cualquiera. Con Fitqo basta una foto:
              la IA reconoce lo que hay en tu plato y hace las cuentas por ti.
            </p>
            <ul className="flex flex-col gap-3">
              {aiPoints.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-zinc-300">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15">
                    <Check className="h-3 w-3 text-emerald-400" strokeWidth={3} />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Features */}
      <section id="funciones" className="scroll-mt-20 border-t border-zinc-800/60">
        <div className="mx-auto flex max-w-6xl flex-col gap-12 px-5 py-20 sm:px-8 lg:py-28">
          <Reveal>
            <SectionHeading
              eyebrow="Funciones"
              title="Una sola app para comer, entrenar y progresar"
              description="Todo conectado: lo que comes ajusta tu plan y cada entreno suma a tu racha."
            />
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, i) => (
              <Reveal key={feature.title} delay={(i % 3) * 0.08}>
                <article className="flex h-full flex-col gap-4 rounded-3xl border border-zinc-800/60 bg-zinc-900/60 p-6 transition-colors duration-200 hover:border-emerald-500/40">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/10">
                    <feature.icon className="h-5 w-5 text-emerald-400" />
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-base font-bold text-zinc-100">{feature.title}</h3>
                    <p className="text-sm leading-relaxed text-zinc-400">{feature.description}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        id="como-funciona"
        className="scroll-mt-20 border-t border-zinc-800/60 bg-zinc-900/30"
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-12 px-5 py-20 sm:px-8 lg:py-28">
          <Reveal>
            <SectionHeading eyebrow="Cómo funciona" title="Empieza hoy en tres pasos" />
          </Reveal>

          <div className="grid gap-4 md:grid-cols-3">
            {steps.map((step, i) => (
              <Reveal key={step.title} delay={i * 0.1}>
                <div className="flex h-full flex-col gap-4 rounded-3xl border border-zinc-800/60 bg-zinc-950 p-6">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500 text-base font-black text-zinc-950">
                    {i + 1}
                  </span>
                  <h3 className="text-lg font-bold text-zinc-100">{step.title}</h3>
                  <p className="text-sm leading-relaxed text-zinc-400">{step.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Outcomes */}
      <section id="resultados" className="scroll-mt-20 border-t border-zinc-800/60">
        <div className="mx-auto flex max-w-6xl flex-col gap-12 px-5 py-20 sm:px-8 lg:py-28">
          <Reveal>
            <SectionHeading
              eyebrow="Resultados"
              title="Lo que cambia cuando usas Fitqo"
              description="Los resultados vienen de la constancia. Fitqo hace que ser constante sea fácil."
            />
          </Reveal>

          <div className="grid gap-4 md:grid-cols-3">
            {outcomes.map((item, i) => (
              <Reveal key={item.title} delay={i * 0.1}>
                <div className="flex h-full flex-col gap-3 rounded-3xl bg-gradient-to-b from-emerald-500/10 to-transparent p-6 ring-1 ring-emerald-500/20">
                  <item.icon className="h-6 w-6 text-emerald-400" />
                  <h3 className="text-xl font-black tracking-tight text-zinc-50">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-zinc-400">{item.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Install */}
      <section id="instalar" className="scroll-mt-20 border-t border-zinc-800/60 bg-zinc-900/30">
        <div className="mx-auto flex max-w-6xl flex-col gap-12 px-5 py-20 sm:px-8 lg:py-28">
          <Reveal>
            <SectionHeading
              eyebrow="Instalar"
              title="Sin App Store. Lista en segundos."
              description="Fitqo se instala desde el navegador y vive en tu pantalla de inicio como cualquier otra app."
            />
          </Reveal>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Reveal>
              <div className="flex h-full flex-col gap-4 rounded-3xl border border-zinc-800/60 bg-zinc-950 p-6">
                <h3 className="text-lg font-bold text-zinc-100">iPhone</h3>
                <ol className="flex flex-col gap-3 text-sm text-zinc-400">
                  <li>1. Abre Fitqo en Safari.</li>
                  <li className="flex flex-wrap items-center gap-1.5">
                    2. Toca <Share className="h-4 w-4 text-zinc-200" aria-label="Compartir" />
                    <span className="font-semibold text-zinc-200">Compartir.</span>
                  </li>
                  <li className="flex flex-wrap items-center gap-1.5">
                    3. Elige <SquarePlus className="h-4 w-4 text-zinc-200" aria-hidden />
                    <span className="font-semibold text-zinc-200">Agregar a inicio.</span>
                  </li>
                </ol>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="flex h-full flex-col gap-4 rounded-3xl border border-zinc-800/60 bg-zinc-950 p-6">
                <h3 className="text-lg font-bold text-zinc-100">Android</h3>
                <ol className="flex flex-col gap-3 text-sm text-zinc-400">
                  <li>1. Abre Fitqo en Chrome.</li>
                  <li className="flex flex-wrap items-center gap-1.5">
                    2. Toca el menú
                    <EllipsisVertical className="h-4 w-4 text-zinc-200" aria-label="Menú" />
                  </li>
                  <li>
                    3. Elige <span className="font-semibold text-zinc-200">Instalar app.</span>
                  </li>
                </ol>
              </div>
            </Reveal>

            {/* QR: only useful on a computer (mouse/trackpad), whatever the width */}
            <Reveal
              delay={0.2}
              className="hidden pointer-fine:block md:col-span-2 lg:col-span-1"
            >
              <div className="flex h-full items-center gap-5 rounded-3xl border border-emerald-500/30 bg-emerald-500/5 p-6">
                <InstallQr />
                <div className="flex flex-col gap-2">
                  <h3 className="text-lg font-bold text-zinc-100">¿Estás en tu computadora?</h3>
                  <p className="text-sm leading-relaxed text-zinc-400">
                    Escanea el código con la cámara de tu teléfono para abrir Fitqo ahí.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="preguntas" className="scroll-mt-20 border-t border-zinc-800/60">
        <div className="mx-auto flex max-w-3xl flex-col gap-10 px-5 py-20 sm:px-8 lg:py-28">
          <Reveal>
            <SectionHeading eyebrow="Preguntas" title="Preguntas frecuentes" />
          </Reveal>

          <div className="flex flex-col gap-3">
            {faqs.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-3xl border border-zinc-800/60 bg-zinc-900/60 px-6 open:border-zinc-700"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-base font-semibold text-zinc-100 [&::-webkit-details-marker]:hidden">
                  {faq.q}
                  <ChevronDown className="h-5 w-5 shrink-0 text-zinc-500 transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <p className="pb-5 text-sm leading-relaxed text-zinc-400">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-zinc-800/60">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/15 via-zinc-900 to-zinc-950 px-6 py-14 text-center sm:px-12">
              <div
                aria-hidden
                className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-emerald-500/20 blur-[100px]"
              />
              <div className="relative flex flex-col items-center gap-5">
                <h2 className="max-w-xl text-3xl font-black tracking-tight text-balance sm:text-4xl">
                  Tu próxima comida puede ser tu primer registro
                </h2>
                <p className="max-w-md text-base text-pretty text-zinc-400">
                  Crea tu cuenta en un minuto, sin contraseña. Tu plan te espera.
                </p>
                <PrimaryCta />
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
