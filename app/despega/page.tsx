import type { Metadata } from "next";
import { Despega } from "@/components/despega";

export const metadata: Metadata = { title: "Despega: becas y oportunidades", description: "Becas para estudiantes de secundaria y postulantes del Perú, con requisitos claros, fechas y enlaces oficiales." };

export default function Page() {
  return <><h1>Despega</h1><p className="mut" style={{ marginTop: 8, maxWidth: "62ch" }}>Becas y oportunidades para estudiar aunque el dinero no alcance. Requisitos claros, fechas y el enlace oficial.</p><Despega /></>;
}
