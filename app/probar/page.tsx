import type { Metadata } from "next";
import { Trial } from "@/components/trial";
export const metadata: Metadata = { title: "Simulacro gratis sin crear cuenta", description: "Resuelve 10 preguntas reales de la UNASAM o de Beca 18 y mira tu resultado con soluciones. Sin crear cuenta." };
export default function Page() { return <Trial />; }
