"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { Attempt, ExamType, Mode } from "@/lib/types";
import { useBank, useSession } from "./session";
import { Exam, loadRunning, newRun, runningKey, type Running } from "./exam";
import { Report } from "./report";
import { Chips } from "./ui";
import { EXAMS, pick, real } from "@/lib/exams";
import { keepGuest } from "@/lib/guest";
import { writeLocal } from "@/lib/store";

const GUEST = "invitado";
/** Simulacro de 10 preguntas sin cuenta. No consulta la base: todo ocurre en el equipo. */
export function Trial() {
  const s = useSession(), inside = s.status === "in";
  const [type, setType] = useState<ExamType>("UNASAM"), [run, setRun] = useState<Running | null>(null), [saved, setSaved] = useState<Running | null>(null), [report, setReport] = useState<Attempt | null>(null);
  const { bank, error, retry } = useBank(run?.type ?? report?.type ?? type);
  useEffect(() => { setSaved(loadRunning(GUEST)); }, []);
  const begin = (r: Running) => { setReport(null); setSaved(null); setType(r.type); setRun(r); scrollTo(0, 0); };
  const onEnd = useCallback((a: Attempt) => { setRun(null); setReport(a); if (a.mode === "SIMULACRO") keepGuest(a); scrollTo(0, 0); }, []);
  const start = (mode: Mode, ids: number[], t = type) => begin(newRun(t, mode, ids));

  if (error) return <><h1>No se pudieron cargar las preguntas</h1><p>Revisa tu conexión a internet.</p><button className="go" onClick={retry}>Intentar otra vez</button></>;
  if (run && bank) return <Exam key={run.id} start={run} bank={bank} user={GUEST} onEnd={onEnd} />;
  if (report && bank) return <>
    {!inside && <div className="pen"><h2>Guarda este resultado</h2><p>Con una cuenta gratis ves tu avance, tu pronóstico y un plan según tus errores. Si la creas hoy en este equipo, tu simulacro pasa a tu cuenta.</p><Link className="btn go" href="/?crear=1" prefetch={false}>Crear mi cuenta</Link></div>}
    <Report h={report} bank={bank} history={[]} guest onPractice={(ids) => start("PRACTICA", ids, report.type)} />
  </>;
  return <>
    <h1>Mide cómo estás, sin crear cuenta</h1>
    <p className="mut" style={{ marginTop: 10, maxWidth: 640 }}>Son 10 preguntas que ya salieron en el examen, de varios cursos. Al terminar ves tu puntaje, en qué te fue mejor y la solución de cada una.</p>
    {inside && <p>Ya tienes una cuenta abierta. Para que cuente en tu progreso, <Link href="/simulador" prefetch={false}>practica desde aquí</Link>.</p>}
    {saved && <div className="pen"><p>Dejaste un simulacro a medias: {Object.keys(saved.a).length} de {saved.ids.length} respondidas.</p><button onClick={() => begin(saved)}>Continuar</button><button onClick={() => { writeLocal(runningKey(GUEST), null); setSaved(null); }}>Descartar</button></div>}
    <Chips label="Examen" items={Object.values(EXAMS).map((e) => e.name)} isOn={(x) => x === EXAMS[type].name} onPick={(x) => setType(x === EXAMS.UNASAM.name ? "UNASAM" : "BECA18")} />
    <p>Tienes {Math.round((10 * EXAMS[type].seconds) / 60)} minutos, el mismo ritmo del examen real. Ten papel y lápiz.</p>
    <button className="go" disabled={!bank} onClick={() => bank && start("SIMULACRO", pick(real(bank.list), 10))}>{bank ? "Empezar" : "Cargando preguntas..."}</button>
  </>;
}
