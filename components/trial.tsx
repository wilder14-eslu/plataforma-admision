"use client";
import { PageHead } from "@/components/page-head";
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
import { readChallenge, type Challenge } from "@/lib/challenge";

const GUEST = "invitado";
/** Simulacro de 10 preguntas sin cuenta. No consulta la base: todo ocurre en el equipo. */
export function Trial() {
  const s = useSession(), inside = s.status === "in";
  const [type, setType] = useState<ExamType>("UNASAM"), [run, setRun] = useState<Running | null>(null), [saved, setSaved] = useState<Running | null>(null), [report, setReport] = useState<Attempt | null>(null);
  const { bank, error, retry } = useBank(run?.type ?? report?.type ?? type);
  const [dare, setDare] = useState<Challenge | null>(null);
  useEffect(() => { const c = readChallenge(location.search); if (c) { setDare(c); setType(c.type); } else setSaved(loadRunning(GUEST)); }, []);
  // Solo preguntas que existen en el banco: el enlace puede venir editado.
  const same = dare && bank && type === dare.type ? dare.ids.filter((n) => bank.by.has(n)) : [], fair = !!dare && same.length === dare.ids.length;
  const mine = dare && report && report.answers.length === dare.ids.length && dare.ids.every((n, i) => report.answers[i].n === n) ? report.answers.filter((x) => x.a === bank?.by.get(x.n)?.key).length : null;
  const begin = (r: Running) => { setReport(null); setSaved(null); setType(r.type); setRun(r); scrollTo(0, 0); };
  const onEnd = useCallback((a: Attempt) => { setRun(null); setReport(a); if (a.mode === "SIMULACRO") keepGuest(a); scrollTo(0, 0); }, []);
  const start = (mode: Mode, ids: number[], t = type) => begin(newRun(t, mode, ids));

  if (error) return <><h1>No se pudieron cargar las preguntas</h1><p>Revisa tu conexión a internet.</p><button className="go" onClick={retry}>Intentar otra vez</button></>;
  if (run && bank) return <Exam key={run.id} start={run} bank={bank} user={GUEST} onEnd={onEnd} />;
  if (report && bank) return <>
    {mine !== null && <div className="duel" role="status"><p><b>{mine}</b>Tú</p><p><b>{dare!.ok}</b>Quien te retó</p><h2>{mine > dare!.ok ? "Ganaste el reto" : mine === dare!.ok ? "Empataron" : "Esta vez te ganaron"}</h2></div>}
    {!inside && <div className="pen"><h2>Guarda este resultado</h2><p>Con una cuenta gratis ves tu avance, tu pronóstico y un plan según tus errores. Si la creas hoy en este equipo, tu simulacro pasa a tu cuenta.</p><Link className="btn go" href="/?crear=1" prefetch={false}>Crear mi cuenta</Link></div>}
    <Report h={report} bank={bank} history={[]} guest onPractice={(ids) => start("PRACTICA", ids, report.type)} />
  </>;
  if (dare) return <>
    <PageHead at="/simulador" title="Te retaron. ¿Puedes superarlo?" lead={`Son las mismas ${dare.ids.length} preguntas de ${EXAMS[dare.type].name} que resolvió quien te envió el enlace. No necesitas cuenta.`} fact={{ n: dare.ok, of: dare.ids.length, text: "aciertos por superar" }} />
    {bank && !fair ? <p>Este enlace está incompleto. <button onClick={() => setDare(null)}>Probar otras 10 preguntas</button></p>
      : <div className="row"><button className="go" disabled={!bank} onClick={() => start("SIMULACRO", same, dare.type)}>{bank ? "Aceptar el reto" : "Cargando preguntas..."}</button><span className="mut">Tienes {Math.round((dare.ids.length * EXAMS[dare.type].seconds) / 60)} minutos. Ten papel y lápiz.</span></div>}
  </>;
  return <>
    <PageHead at="/simulador" title="Mide cómo estás, sin crear cuenta" lead="Son 10 preguntas de varios cursos. Al terminar ves tu puntaje, en qué te fue mejor y la solución de cada una." />
    {inside && <p>Ya tienes una cuenta abierta. Para que cuente en tu progreso, <Link href="/simulador" prefetch={false}>practica desde aquí</Link>.</p>}
    {saved && <div className="pen"><p>Dejaste un simulacro a medias: {Object.keys(saved.a).length} de {saved.ids.length} respondidas.</p><button onClick={() => begin(saved)}>Continuar</button><button onClick={() => { writeLocal(runningKey(GUEST), null); setSaved(null); }}>Descartar</button></div>}
    <Chips label="Examen" items={Object.values(EXAMS).map((e) => e.name)} isOn={(x) => x === EXAMS[type].name} onPick={(x) => setType(x === EXAMS.UNASAM.name ? "UNASAM" : "BECA18")} />
    <p>Tienes {Math.round((10 * EXAMS[type].seconds) / 60)} minutos, el mismo ritmo del examen real. Ten papel y lápiz.</p>
    <button className="go" disabled={!bank} onClick={() => bank && start("SIMULACRO", pick(real(bank.list), 10))}>{bank ? "Empezar" : "Cargando preguntas..."}</button>
  </>;
}
