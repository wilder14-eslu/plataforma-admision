"use client";
import { PageHead } from "@/components/page-head";
import { Guide } from "@/components/guide";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Attempt, ExamType } from "@/lib/types";
import { useBank, useSession } from "@/components/session";
import { newRun, runningKey } from "@/components/exam";
import { Compare } from "@/components/compare";
import { Report } from "@/components/report";
import { topicMap } from "@/lib/topics";
import { TopicMap } from "@/components/topic-map";
import { Bar, Chips } from "@/components/ui";
import { EXAMS, pct } from "@/lib/exams";
import { groupBy, score } from "@/lib/stats";
import { writeLocal } from "@/lib/store";

export default function Progress() {
  const s = useSession(), router = useRouter(), [type, setType] = useState<ExamType>(s.profile!.meta === "BECA18" ? "BECA18" : "UNASAM"), [open, setOpen] = useState<Attempt | null>(null);
  const { bank, error, retry } = useBank(type), mine = s.history.filter((h) => h.type === type);
  if (error) return <p>No se pudo cargar tu progreso. <button onClick={retry}>Intentar otra vez</button></p>;
  if (!bank) return <p role="status">Cargando tu progreso...</p>;
  const practice = (ids: number[]) => { writeLocal(runningKey(s.user!.id), newRun(type, "PRACTICA", ids)); router.push("/simulador?empezar=1"); };
  if (open) return <><p><button onClick={() => { setOpen(null); scrollTo(0, 0); }}>Volver a mi progreso</button></p><Report h={open} bank={bank} history={s.history} onPractice={practice} /></>;
  const topics = topicMap(bank.list, mine), well = topics.filter((t) => t.state === "dominado" || t.state === "bien").length;
  const answers = mine.flatMap((h) => h.answers).filter((x) => bank.by.get(x.n) && !bank.by.get(x.n)!.claveDudosa);
  return <>
    <PageHead at="/progreso" title="Mi progreso" lead="Mira cuánto avanzaste y qué te conviene reforzar." fact={{ n: well, of: topics.length, text: "temas en los que vas bien" }}><Guide id="progreso" /></PageHead>
    <Chips label="Examen" items={Object.values(EXAMS).map((e) => e.name)} isOn={(x) => x === EXAMS[type].name} onPick={(x) => setType(x === EXAMS.UNASAM.name ? "UNASAM" : "BECA18")} />
    {!mine.length ? <p>Todavía no tienes resultados de {EXAMS[type].name}. Rinde un simulacro corto para empezar a medir tu avance.</p> : <>
      <div data-tour="comparar"><Compare type={type} bank={bank} history={s.history} est={null} /></div>
      <div data-tour="temas"><TopicMap bank={bank} history={mine} onPractice={practice} /></div>
      <div data-tour="barras"><h3 className="h">Aciertos acumulados por curso</h3>{groupBy(answers, bank.by, (q) => q.curso).map((x) => <Bar key={x.k} name={x.k} to={x.p} text={`${x.ok} de ${x.n}, ${pct(x.p)}`} />)}</div>
      <div data-tour="historial"><h3 className="h">Historial</h3>
      {[...mine].sort((a, b) => b.at - a.at).map((h) => { const r = score(h.answers, bank.by, type); return <div key={h.id} className="dy"><p>{new Date(h.at).toLocaleDateString("es-PE", { day: "numeric", month: "short", year: "numeric" })}</p><p><b>{h.mode === "SIMULACRO" ? "Simulacro" : "Práctica"}</b>: {r.ok} de {r.n} aciertos, {r.points} de {r.max} puntos</p><div><button onClick={() => { setOpen(h); scrollTo(0, 0); }}>Ver reporte</button></div></div>; })}</div>
    </>}
  </>;
}
