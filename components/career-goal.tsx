"use client";
import { useState } from "react";
import Link from "next/link";
import { CAREERS, EXAMS } from "@/lib/exams";
import { needed } from "./goal-sheet";
/** Cuántos aciertos pidió cada carrera en el último proceso. Supone que no se deja nada en blanco. */
export function CareerGoal() {
  const [c, set] = useState("Ingeniería Civil"), total = EXAMS.UNASAM.total, [cut] = CAREERS[c], n = needed(cut, "UNASAM", 1);
  return <section className="pull" aria-labelledby="cuantos">
    <div><h2 id="cuantos">¿Cuántas preguntas necesitas acertar?</h2>
      <label style={{ maxWidth: 360, marginTop: 14 }}>Elige tu carrera<select value={c} onChange={(e) => set(e.target.value)}>{Object.keys(CAREERS).map((x) => <option key={x}>{x}</option>)}</select></label>
      <p aria-live="polite" style={{ marginTop: 16 }}><b className="big">{n}</b> <span className="of">de {total}</span></p>
      <p className="mut">El último ingresante a {c} en 2026-I sacó {cut} puntos. Cambia en cada proceso: apunta un poco más alto.</p>
      <Link href="/probar" prefetch={false}>Mide cuántas acertarías hoy</Link></div>
    <div className="sheet" aria-hidden="true">{Array.from({ length: total }, (_, i) => <i key={i} className={i < n ? "goal" : ""} />)}</div>
  </section>;
}
