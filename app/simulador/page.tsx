"use client";
import { PageHead } from "@/components/page-head";
import { Guide } from "@/components/guide";
import { useCallback, useEffect, useState } from "react";
import type { Attempt, ExamType, Mode } from "@/lib/types";
import { useBank, useSession } from "@/components/session";
import { Exam, loadRunning, newRun, runningKey, type Running } from "@/components/exam";
import { Report } from "@/components/report";
import { Setup } from "@/components/setup";
import { writeLocal } from "@/lib/store";

export default function Simulator() {
  const s = useSession(), user = s.user!.id;
  const [type, setType] = useState<ExamType>(s.profile!.meta === "BECA18" ? "BECA18" : "UNASAM");
  const [run, setRun] = useState<Running | null>(null), [saved, setSaved] = useState<Running | null>(null), [report, setReport] = useState<Attempt | null>(null);
  const { bank, error, retry } = useBank(run?.type ?? report?.type ?? type);
  const begin = useCallback((r: Running) => { setReport(null); setSaved(null); setRun(r); setType(r.type); scrollTo(0, 0); }, []);

  useEffect(() => {
    const r = loadRunning(user); if (!r) return;
    // Desde "Mi plan" y "Progreso" se llega con el examen ya preparado: empieza directo.
    if (new URLSearchParams(location.search).has("empezar")) { history.replaceState(null, "", "/simulador"); begin(r); } else setSaved(r);
  }, [user, begin]);

  const { finish, setDone } = s;
  const onEnd = useCallback((a: Attempt, plan?: string) => { setRun(null); setReport(a); scrollTo(0, 0); void finish(a); if (plan) void setDone(a.type, plan, true).catch(() => {}); }, [finish, setDone]);

  if (error) return <><h2>No se pudieron cargar las preguntas</h2><p>Revisa tu conexión a internet.</p><button className="go" onClick={retry}>Intentar otra vez</button></>;
  if (!bank) return <p role="status">Cargando preguntas...</p>;
  if (run) return <Exam key={run.id} start={run} bank={bank} user={user} onEnd={onEnd} />;
  if (report) return <><p><button onClick={() => { setReport(null); scrollTo(0, 0); }}>Volver al simulador</button></p><Report h={report} bank={bank} history={s.history} onPractice={(ids) => begin(newRun(report.type, "PRACTICA", ids))} /></>;
  const solved = new Set(s.history.flatMap((h) => h.answers).filter((x) => x.a !== null && bank.by.has(x.n)).map((x) => x.n)).size;
  const start = (mode: Mode, ids: number[]) => begin(newRun(type, mode, ids));
  return <>
    <PageHead at="/simulador" title="Practicar" lead="Resuelve preguntas que ya salieron y descubre qué te falta antes del examen." fact={{ n: solved, of: bank.list.length, text: "preguntas resueltas" }}><Guide id="practicar" /></PageHead>
    {saved && <div className="pen"><p>Dejaste un {saved.mode === "SIMULACRO" ? "simulacro" : "ejercicio"} a medias: {Object.keys(saved.a).length} de {saved.ids.length} respondidas.</p><button onClick={() => begin(saved)}>Continuar</button><button onClick={() => { writeLocal(runningKey(user), null); setSaved(null); }}>Descartar</button></div>}
    <Setup key={type} type={type} setType={setType} bank={bank} onStart={start} />
  </>;
}
