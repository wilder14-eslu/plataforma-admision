"use client";
import Link from "next/link";
import type { Attempt, ExamType } from "@/lib/types";
import type { Bank } from "@/lib/bank";
import { CAREERS, MIN_SCORE, pct } from "@/lib/exams";
import { chance, forecast } from "@/lib/stats";
import { BECA_DEFAULT, becaCalc } from "@/lib/beca";
import { Bar } from "./ui";
import { useSession } from "./session";

/** Pronóstico y comparación con el examen real. `est` es el puntaje de este simulacro llevado al examen completo. */
export function Compare({ type, bank, history, est }: { type: ExamType; bank: Bank; history: Attempt[]; est: number | null }) {
  const { profile, saveProfile } = useSession(), P = forecast(history, bank.by, type), missing = 4 - P.used.length;
  const mine = P.ready ? P.points(P.p) : est, day = (t: number) => new Date(t).toLocaleDateString("es-PE", { day: "numeric", month: "short" });
  const one = (x: number) => String(Math.round(x * 10) / 10);
  let title: string, body: React.ReactNode;
  if (type === "UNASAM") {
    const car = profile?.carrera && CAREERS[profile.carrera] ? profile.carrera : "Ingeniería Civil", [cut, n] = CAREERS[car];
    title = "Tu puntaje frente al examen real";
    const reach = mine === null ? [] : Object.entries(CAREERS).filter(([, v]) => v[0] <= mine).map(([k]) => k), gap = mine === null ? 0 : cut - mine, c = P.ready ? Math.round(100 * chance(P, cut)) : 0;
    body = <>
      <label style={{ maxWidth: 380, marginBottom: 12 }}>Carrera<select value={car} onChange={(e) => void saveProfile({ ...profile!, carrera: e.target.value }).catch(() => {})}>{Object.keys(CAREERS).map((x) => <option key={x}>{x}</option>)}</select></label>
      {mine === null ? <p>Rinde un simulacro de 20 o más preguntas con todos los cursos para ver la comparación.</p>
        : <p>{gap > 0 ? <>Estás a <b>{Math.round(gap)} puntos</b> del corte: equivale a convertir unos {Math.ceil(gap / 4.5)} errores en aciertos en un examen de 80.</> : <>Estás <b>{Math.round(-gap)} puntos por encima</b> del corte de 2026-I.</>}{P.ready && ` Según el modelo, superarías ese puntaje en ${c < 1 ? "menos de 1" : c > 99 ? "más de 99" : c} de cada 100 exámenes como este.`}</p>}
      {est !== null && <Bar name="Este simulacro" to={est / 320} text={one(est)} />}
      {P.ready && <Bar name="Tu pronóstico" kind="rg" from={P.points(P.lo) / 320} to={P.points(P.hi) / 320} text={`${P.points(P.lo)} a ${P.points(P.hi)}`} />}
      <Bar name="Último ingresante 2026-I" kind="cu" to={cut / 320} text={one(cut)} /><Bar name="Mínimo del reglamento" kind="cu" to={MIN_SCORE / 320} text={String(MIN_SCORE)} />
      {mine !== null && <p>{reach.length ? `Con ${Math.round(mine)} puntos habrías alcanzado el corte 2026-I de ${reach.length === 12 ? "todas las carreras del Área A" : reach.join(", ")}.` : `Con ${Math.round(mine)} puntos todavía no habrías alcanzado el corte de ninguna carrera del Área A.`}</p>}
      <p className="mut sm">Puntajes sobre 320. El corte cambia en cada proceso según postulantes y vacantes: es una referencia, no una garantía. {n === 1 ? "En 2026-I ingresó 1 persona" : `En 2026-I ingresaron ${n} personas`} por esta lista.</p>
      <p><Link href="/puntajes" prefetch={false}>Ver los puntajes de la carrera en cada examen desde 2016</Link></p>
    </>;
  } else {
    const B = becaCalc({ ...BECA_DEFAULT, ...profile?.beca }), m = B.m;
    title = "Tu puntaje frente al examen nacional";
    const vs = (v: number, t: string) => { const d = v - mine!; return d > 0 ? `Te faltan ${Math.ceil(d / 2)} aciertos para ${t} (${v}). ` : `Superas ${t} (${v}) por ${Math.round(-d)} puntos. `; };
    body = <>
      <p>{mine === null ? "Rinde el simulacro nacional completo para compararte con el mínimo y con tu objetivo." : <>{m.nombre}. {vs(m.minimo, "el mínimo")}{B.target > m.minimo && vs(B.target, "tu objetivo")}</>}</p>
      {est !== null && <Bar name="Este simulacro" to={est / 120} text={one(est)} />}
      {P.ready && <Bar name="Tu pronóstico" kind="rg" from={P.points(P.lo) / 120} to={P.points(P.hi) / 120} text={`${P.points(P.lo)} a ${P.points(P.hi)}`} />}
      <Bar name="Mínimo del examen" kind="cu" to={m.minimo / 120} text={String(m.minimo)} />{B.target > m.minimo && <Bar name="Tu objetivo" kind="cu" to={B.target / 120} text={String(B.target)} />}
      <p className="mut sm">Puntajes sobre 120, con las reglas de la convocatoria 2027.</p>
    </>;
  }
  return <>
    <h3 className="h">{title}</h3>{body}
    <h3 className="h">Pronóstico de nota</h3>
    {!P.ready ? <p>Te {missing === 1 ? "falta 1 simulacro" : `faltan ${missing} simulacros`} de 10 o más preguntas para calcularlo.</p>
      : <p><b className="pn">{P.points(P.lo)} a {P.points(P.hi)} puntos</b> de {P.max} en tu próximo examen completo; lo más probable, cerca de {P.points(P.p)}. {P.slope > 1.28 * P.slopeSd ? "Tu tendencia es de mejora." : P.slope < -1.28 * P.slopeSd ? "Tu tendencia es a la baja: repasa errores antes de otro simulacro." : "Todavía no hay una tendencia clara."}</p>}
    {P.used.slice(-8).map((x, i) => <Bar key={i} name={day(x.at)} to={x.k / x.n} text={`${x.k} de ${x.n}, ${pct(x.k / x.n)}`} />)}
    {P.ready && <><Bar name={<b>Siguiente</b>} kind="rg" from={P.lo} to={P.hi} text={`${pct(P.lo)} a ${pct(P.hi)}`} /><p className="mut sm">Rango con 80% de probabilidad según el modelo, con {P.used.length} simulacros tuyos. No predice si ingresarás: eso depende de los demás postulantes y de las vacantes.</p></>}
  </>;
}
