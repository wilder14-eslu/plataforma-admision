import type { Metadata } from "next";
import { Despega } from "@/components/despega";

export const metadata: Metadata = { title: "Despega: becas y oportunidades", description: "Becas para estudiantes de secundaria y postulantes del Perú, con requisitos claros, fechas y enlaces oficiales." };

export default function Page() {
  return <Despega />;
}
