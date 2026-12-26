"use client";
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
    <h1>Puntajes por carrera</h1>
    <p className="mut" style={{ marginTop: 8, maxWidth: "62ch" }}>El puntaje más alto, el del último ingresante y el máximo que se podía obtener en cada ordinario desde 2016. Toca un examen para ver su detalle.</p>
    <Guide id="puntajes" />
    <label data-tour="carrera" style={{ maxWidth: 420 }}>Carrera<select value={career} onChange={(e) => setCareer(e.target.value)}>{Object.keys(CAREERS).map((c) => <option key={c}>{c}</option>)}</select></label>
    <div data-tour="linea"><ScoreTimeline career={career} mine={P?.ready ? P.points(P.p) : null} /></div>
    <p><Link href="/progreso" prefetch={false}>Ver mi progreso</Link></p>
  </>;
}
