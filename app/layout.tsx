import type { Metadata, Viewport } from "next";
import "@fontsource/atkinson-hyperlegible/400.css";
import "@fontsource/atkinson-hyperlegible/700.css";
import "@fontsource/familjen-grotesk/700.css";
import "./globals.css";
import { SessionProvider } from "@/components/session";
import { Shell } from "@/components/shell";
import { SITE } from "@/lib/site";
import { Analytics } from "@/components/analytics";
import { preconnect } from "react-dom";

export const metadata: Metadata = {
  title: { default: "Cumbre: admisión UNASAM y Beca 18", template: "%s | Cumbre" },
  metadataBase: new URL(SITE.url),
  openGraph: { type: "website", locale: "es_PE", siteName: SITE.name, images: [{ url: "/compartir.png?v=2", width: 1200, height: 630, alt: "Cumbre: practica gratis para la UNASAM y Beca 18" }] },
  twitter: { card: "summary_large_image" },
  manifest: "/manifest.webmanifest",
  description: "Simulacros con preguntas reales, solucionario paso a paso y plan de estudio gratuito para UNASAM (Área A) y Beca 18.",
};
export const viewport: Viewport = { themeColor: "#0b4555" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Abre la conexión con el servidor de cuentas antes de necesitarla.
  const server = process.env.AMPLIFY_BACKEND_URL; if (server) preconnect(server, { crossOrigin: "use-credentials" });
  return (
    <html lang="es"><body>
      <SessionProvider><Shell>{children}</Shell></SessionProvider>
      <Analytics />
    </body></html>
  );
}
