import type { Metadata, Viewport } from "next";
import "@fontsource/atkinson-hyperlegible/400.css";
import "@fontsource/atkinson-hyperlegible/700.css";
import "@fontsource/familjen-grotesk/700.css";
import "./globals.css";
import { SessionProvider } from "@/components/session";
import { Shell } from "@/components/shell";
import { Analytics } from "@/components/analytics";

export const metadata: Metadata = {
  title: { default: "Cumbre: admisión UNASAM y Beca 18", template: "%s | Cumbre" },
  manifest: "/manifest.webmanifest",
  description: "Simulacros con preguntas reales, solucionario paso a paso y plan de estudio gratuito para UNASAM (Área A) y Beca 18.",
};
export const viewport: Viewport = { themeColor: "#0b4555" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es"><body>
      <SessionProvider><Shell>{children}</Shell></SessionProvider>
      <Analytics />
    </body></html>
  );
}
