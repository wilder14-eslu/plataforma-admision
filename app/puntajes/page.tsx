"use client";
import { PageHead } from "@/components/page-head";
import { Guide } from "@/components/guide";
import Link from "next/link";
import { useState } from "react";
import { ScoreTimeline } from "@/components/score-timeline";
import { useBank, useSession } from "@/components/session";
import { CAREERS } from "@/lib/exams";
import { forecast } from "@/lib/stats";

export default function Scores() {
  const s = useSession(), { bank } = useBank("UNASAM"), own = s.profile!.carrera && CAREERS[s.profile!.carrera] ? s.profile!.carrera : "Ingeniería Civil", [career, setCareer] = useState(own);
  const P = bank ? forecast(s.history, bank.by, "UNASAM") : null;
  return <>
    <PageHead at="/puntajes" title="Puntajes por carrera" lead="Descubre con qué puntaje se ingresó a tu carrera en cada examen desde 2016." fact={{ n: CAREERS[career][0], of: 320, text: `puntos sacó el último ingresante a ${career} en 2026-I` }}><Guide id="puntajes" /></PageHead>
    <label data-tour="carrera" style={{ maxWidth: 420 }}>Carrera<select value={career} onChange={(e) => setCareer(e.target.value)}>{Object.keys(CAREERS).map((c) => <option key={c}>{c}</option>)}</select></label>
    <div data-tour="linea"><ScoreTimeline career={career} mine={P?.ready ? P.points(P.p) : null} /></div>
    <p><Link href="/progreso" prefetch={false}>Ver mi progreso</Link></p>
  </>;
}
