"use client";
import { useEffect, useRef, useState } from "react";
import type { BecaData } from "@/lib/types";
import { BECA_DEFAULT, becaCalc, shareAbove } from "@/lib/beca";
import { DEPARTAMENTOS, MODALIDADES } from "@/lib/beca-datos";
import { useSession } from "./session";

/** Mínimo, objetivo y puntos por condiciones de Beca 18. `level` es el pronóstico del alumno, si ya existe. */
export function BecaCalculator({ level }: { level: number | null }) {
  const { profile, saveProfile } = useSession();
  const [b, set] = useState<BecaData>({ ...BECA_DEFAULT, ...profile?.beca });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined), save = useRef(saveProfile), prof = useRef(profile);
  useEffect(() => { save.current = saveProfile; prof.current = profile; });
  const latest = useRef<BecaData | null>(null);
  // Se guarda al dejar de escribir o al salir: menos escrituras en la base.
  const flush = useRef(() => { if (latest.current) { const beca = latest.current; latest.current = null; void save.current({ ...prof.current!, beca }).catch(() => {}); } });
  useEffect(() => { const f = flush.current; return () => { clearTimeout(timer.current); f(); }; }, []);
  const up = (k: keyof BecaData) => (e: { target: { value: string } }) => {
    const next = { ...b, [k]: e.target.value }; set(next); clearTimeout(timer.current);
    latest.current = next; timer.current = setTimeout(() => flush.current(), 2500);
  };
  const B = becaCalc(b), m = B.m, mine = b.en !== "" ? +b.en : level, total = mine === null ? 0 : mine + B.extra;
  const num = (k: keyof BecaData, label: string) => <input aria-label={label} type="number" min={1} inputMode="numeric" value={b[k]} onChange={up(k)} />;
  const sel = (k: keyof BecaData, label: string, o: [string, string][]) => <label>{label}<select value={b[k]} onChange={up(k)}>{o.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>;
  return (
    <details style={{ marginBottom: 24 }}>
      <summary><h3>Tu puntaje objetivo en Beca 18</h3></summary>
      <p className="mut sm">Con las bases de la convocatoria 2027 (RDE 175-2026) y la lista de preseleccionados del 23/12/2026. Ese examen ya pasó: para la 2028 las reglas pueden cambiar.</p>
      <div className="grid2">
        {sel("m", "Modalidad", Object.entries(MODALIDADES).map(([k, v]) => [k, v.nombre]))}
        {sel("se", "Clasificación socioeconómica (SISFOH)", [["PE", "Pobreza extrema"], ["P", "Pobreza"], ["N", "No pobre o sin clasificación"]])}
        {m.orden ? <>
          <label>Puesto, penúltimo grado<span className="row" style={{ flexWrap: "nowrap" }}>{num("p1", "Puesto en el penúltimo grado")} de {num("n1", "Alumnos en el penúltimo grado")}</span></label>
          <label>Puesto, último grado<span className="row" style={{ flexWrap: "nowrap" }}>{num("p2", "Puesto en el último grado")} de {num("n2", "Alumnos en el último grado")}</span></label>
        </> : <label>Promedio de los dos últimos grados<input type="number" min={0} max={20} step={0.1} value={b.pr} onChange={up("pr")} /></label>}
        {sel("d", "Departamento de tu colegio", Object.keys(DEPARTAMENTOS).sort((a, c) => a.localeCompare(c, "es")).map((d) => [d, d]))}
        {sel("ex", "Concursos o juegos escolares, etapa nacional", [["0", "Ninguno"], ["1", "Participé (+1)"], ["2", "Puesto 1 a 3, o ambos (+2)"]])}
        {sel("ot", "Otra condición priorizable", [["0", "Ninguna"], ["4", "Tengo al menos una (+4)"]])}
        {sel("ie", "Universidad o instituto", [["10", "Público (+10)"], ["5", "Privado (+5)"]])}
        {sel("q", "Quintil de tu región", [["", "Todavía no lo sé"], ["20", "Quintil 1 (+20)"], ["15", "Quintil 2 (+15)"], ["10", "Quintil 3 (+10)"], ["5", "Quintil 4 (+5)"], ["0", "Quintil 5 (0)"]])}
        <label>Mi puntaje del examen, si ya lo rendí<input type="number" min={0} max={120} step={2} value={b.en} onChange={up("en")} /></label>
      </div>
      <div className="card" style={{ marginTop: 16 }} aria-live="polite">
        {!B.allowed && <p className="not">La modalidad Ordinaria exige pobreza o pobreza extrema en el SISFOH. Mira otra modalidad.</p>}
        {B.meets === false && <p className="not">Con esos datos no cumples el {B.grades}{B.detail && ` (${B.detail})`}. Confírmalo en tu constancia: los empates de notas pueden ampliar el grupo.</p>}
        <div className="nums"><div><b>{m.minimo}</b>mínimo: {m.minimo / 2} aciertos de 60</div>{B.target > 0 && <div><b>{B.target}</b>objetivo: {B.target / 2} aciertos</div>}<div><b>+{B.extra}</b>por tus condiciones</div></div>
        {mine !== null && <p><b>{b.en !== "" ? "Tu puntaje" : "Tu pronóstico"}: {mine}.</b> {mine < m.minimo ? `Te faltan ${Math.ceil((m.minimo - mine) / 2)} aciertos para el mínimo.` : `Sumas ${total} de 140 en preselección. En 2027, ${Math.round(100 * shareAbove(m, total))} de cada 100 preseleccionados de tu modalidad tuvieron ese puntaje o más. Selección: ${b.q !== "" ? total + +b.ie + +b.q : `entre ${total + +b.ie} y ${total + +b.ie + 20}`} de 170.`}</p>}
        <p className="sm">{B.meets ? `Cumples el ${B.grades}. ` : ""}Las notas y el orden de mérito son un requisito ({B.grades}): no suman puntos.</p>
        <p className="mut sm" style={{ margin: 0 }}>{B.target ? `Con ${m.referencia} puntos de preselección o más hubo casi tantos preseleccionados como becas (${m.becas} becas, ${m.preseleccionados} preseleccionados). Es una referencia y no garantiza la beca.` : `En 2027 hubo ${m.preseleccionados} preseleccionados para ${m.becas} becas: superar el mínimo fue lo decisivo.`}</p>
      </div>
    </details>
  );
}
