import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  // No `weight`: Montserrat is a variable font, so one file covers 100–900
  // (listing weights downloads a static file per weight).
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  interactiveWidget: "resizes-content",
  themeColor: "#000000",
};

export const metadata: Metadata = {
  title: "Fitqo",
  description: "Macros con IA, entrenos, rachas y progreso corporal",
  manifest: "/manifest.json",
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Fitqo",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      // globals.css sets smooth scrolling; this tells Next.js to skip it on route changes.
      data-scroll-behavior="smooth"
      className={`${montserrat.variable} h-full antialiased bg-zinc-950`}
    >
      {/* Browser extensions (e.g. ColorZilla's cz-shortcut-listen) inject
          attributes into <body> before hydration. This only silences attribute
          mismatches on <body> itself, not in its children. */}
      <body
        className="min-h-full flex flex-col bg-zinc-950 text-zinc-50"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
