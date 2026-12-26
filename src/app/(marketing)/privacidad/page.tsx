import type { Metadata } from "next";
import Link from "next/link";
import { BackLink } from "@/components/shared/BackLink";

export const metadata: Metadata = {
  title: "Privacidad · Fitqo",
  description: "Qué datos guarda Fitqo, para qué los usa y cómo se procesan las fotos con IA.",
  alternates: { canonical: "/privacidad" },
};

const UPDATED = "26 de diciembre de 2026";
const CONTACT_URL = "https://github.com/gersonjairg";

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 flex flex-col gap-3">
      <h2 className="text-lg font-bold text-zinc-50 sm:text-xl">{title}</h2>
      <div className="flex flex-col gap-3 text-sm leading-relaxed text-zinc-300 sm:text-base">{children}</div>
    </section>
  );
}

/** Privacy notice in plain Spanish. Public URL in Spanish: /privacidad. */
export default function PrivacyPage() {
  return (
    <main className="scroll-mt-16 mx-auto w-full max-w-3xl px-5 pt-6 pb-12 sm:px-8 sm:pt-8 sm:pb-16">
      <BackLink />
      <p className="mt-8 text-xs font-semibold uppercase tracking-widest text-emerald-400">Privacidad</p>
      <h1 className="mt-2 text-3xl font-black tracking-tight text-zinc-50 sm:text-4xl">
        Tus datos, en palabras simples
      </h1>
      <p className="mt-3 text-sm text-zinc-500">Última actualización: {UPDATED}</p>

      <div className="mt-6 rounded-3xl border border-amber-500/30 bg-amber-500/5 p-5 text-sm leading-relaxed text-amber-100">
        <p className="font-semibold text-amber-300">Lo más importante</p>
        <p className="mt-1">
          Las fotos de tus comidas, de las tablas nutricionales y lo que escribes para que la IA calcule
          las calorías se envían a <strong>Google Gemini</strong> para analizarlos. Mientras Fitqo use el
          servicio gratuito de Gemini, Google puede usar ese contenido para mejorar sus productos, y
          personas de su equipo pueden revisarlo. Por eso: <strong>no incluyas personas, documentos ni
          información sensible en las fotos</strong>, solo el plato o el empaque.
        </p>
      </div>

      <div className="mt-10 flex flex-col gap-10">
        <Section id="que-datos" title="Qué datos guardamos">
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>Tu cuenta:</strong> correo electrónico y nombre. Si entras con Google o Facebook,
              recibimos tu correo, tu nombre y tu foto de ese servicio. Si activas Face ID o huella, tu dispositivo
              guarda la llave; nosotros solo guardamos su parte pública.
            </li>
            <li>
              <strong>Tu perfil:</strong> edad, perfil metabólico (masculino o femenino), peso, altura, nivel de actividad, tipo de trabajo y
              objetivo, para calcular tus calorías y macros.
            </li>
            <li>
              <strong>Tu foto de perfil:</strong> la que subas o, si entras con Google o Facebook, una copia
              de la foto de esa cuenta. La guardamos reducida (256 × 256 px) y no se envía a la IA.
            </li>
            <li>
              <strong>Lo que registras:</strong> comidas (alimentos, cantidades, calorías y macros), las
              fotos de tus comidas, tus productos guardados, tus entrenos, y tu peso, medidas y fotos de
              progreso. Las fotos de progreso no se envían a la IA.
            </li>
            <li>
              <strong>Uso de la IA:</strong> cuántos análisis haces al día, para aplicar el límite diario.
            </li>
          </ul>
          <p>No pedimos ni guardamos datos de pago, ubicación ni contactos.</p>
        </Section>

        <Section id="para-que" title="Para qué los usamos">
          <p>
            Solo para que la app funcione: calcular tus metas, registrar lo que comes y mostrarte tu
            progreso. <strong>No vendemos tus datos, no mostramos publicidad y no los compartimos</strong>{" "}
            con nadie más allá de los servicios de la siguiente sección.
          </p>
        </Section>

        <Section id="servicios" title="Servicios que usamos">
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>Amazon Web Services (AWS)</strong>, en Estados Unidos: guarda tu cuenta, tus datos y
              tus fotos. Cada persona solo puede ver lo suyo.
            </li>
            <li>
              <strong>Google Gemini</strong>: analiza las fotos y textos que envías a la IA (ver el aviso de
              arriba). Las fotos se envían en el momento del análisis; la copia que conservamos es la de
              AWS.
            </li>
            <li>
              <strong>Google y Facebook</strong>, solo si eliges iniciar sesión con ellos.
            </li>
          </ul>
        </Section>

        <Section id="tus-decisiones" title="Lo que puedes hacer">
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>Corregir o eliminar</strong> cualquier comida (con su foto) y tus productos desde la
              app, y cambiar o quitar tu foto de perfil y tus registros de peso, medidas y fotos de progreso.
            </li>
            <li>
              <strong>Registrar sin foto</strong>, escribiendo o a mano, si prefieres no enviar imágenes a
              la IA.
            </li>
            <li>
              <strong>Pedir que borremos tu cuenta</strong> y todos tus datos, o una copia de ellos,
              escribiéndonos (ver contacto). Mientras tanto, cerrar sesión no borra tus datos.
            </li>
          </ul>
        </Section>

        <Section id="salud" title="Sobre la salud">
          <p>
            Las calorías y macros son estimaciones con fines informativos, incluidas las de la IA.
            Fitqo no sustituye el consejo de un médico o nutricionista.
          </p>
        </Section>

        <Section id="contacto" title="Contacto y cambios">
          <p>
            Fitqo es un proyecto independiente. Para preguntas o para pedir que borremos tus datos,
            escríbenos a través del{" "}
            <a href={CONTACT_URL} className="font-semibold text-emerald-400 underline underline-offset-4" rel="noopener noreferrer" target="_blank">
              perfil del desarrollador
            </a>
            . Si cambiamos esta política, actualizaremos la fecha de arriba y te avisaremos en la app
            cuando el cambio sea importante.
          </p>
        </Section>
      </div>

      <div className="mt-12">
        <Link href="/" className="text-sm font-semibold text-emerald-400 hover:text-emerald-300">
          ← Volver al inicio
        </Link>
      </div>
    </main>
  );
}
