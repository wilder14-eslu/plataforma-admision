"use client";
import { useState } from "react";
import type { ExamType, Mode } from "@/lib/types";
import type { Bank } from "@/lib/bank";
import { EXAMS, LEVELS, byReading, fullExams, pick, real, shuffle, toggle } from "@/lib/exams";
import { forecast, pendingErrors } from "@/lib/stats";
import { dueReview } from "@/lib/review";
import { Chips } from "./ui";
import { BecaCalculator } from "./beca-calculator";
import { useSession } from "./session";

export function Setup({ type, setType, bank, onStart }: { type: ExamType; setType: (t: ExamType) => void; bank: Bank; onStart: (mode: Mode, ids: number[]) => void }) {
  const { history, favorites } = useSession(), X = EXAMS[type];
  const [mode, setMode] = useState<Mode>("SIMULACRO"), [exams, setExams] = useState<string[]>([]), [courses, setCourses] = useState<string[]>([]), [topics, setTopics] = useState<string[]>([]), [levels, setLevels] = useState<string[]>([]), [count, setCount] = useState(20);
  const names = [...new Set(bank.list.map((q) => q.examName))], allCourses = [...new Set(bank.list.map((q) => q.curso))];
  const courseTopics = courses.length ? [...new Set(bank.list.filter((q) => courses.includes(q.curso)).map((q) => q.tema))] : [], tp = topics.filter((t) => courseTopics.includes(t));
  // Los ejercicios de práctica entran solo si se pide un tema o se eligen a propósito.
  const inExams = exams.length ? bank.list.filter((q) => exams.includes(q.examName)) : tp.length ? bank.list : real(bank.list);
  const pool = inExams.filter((q) => (!courses.length || courses.includes(q.curso)) && (!tp.length || tp.includes(q.tema)) && (!levels.length || levels.includes(LEVELS[q.dificultad])));
  const max = Math.min(pool.length, X.total), n = Math.min(count, max), errors = pendingErrors(history, bank.by), favs = favorites.filter((f) => bank.by.has(f)), P = type === "BECA18" ? forecast(history, bank.by, type) : null;
  const review = (ids: number[]) => onStart("PRACTICA", shuffle(ids).slice(0, 80).sort((a, b) => byReading(bank.by.get(a)!, bank.by.get(b)!)));
  const full = () => { const all = fullExams(bank.list, type), mine = all.filter((id) => exams.includes(bank.list.find((q) => q.examId === id)!.examName)), o = mine.length ? mine : all, e = o[Math.floor(Math.random() * o.length)]; onStart("SIMULACRO", bank.list.filter((q) => q.examId === e).sort((a, b) => a.numero - b.numero).map((q) => q.id)); };
  const short = (x: string) => x.replace(/^(UNASAM|Beca 18) /, "");
  const due = dueReview(history, bank.by), [open, setOpen] = useState(false);
  return (<>
    <Chips label="Examen" items={Object.values(EXAMS).map((e) => e.name)} isOn={(x) => x === X.name} onPick={(x) => { setType(x === EXAMS.UNASAM.name ? "UNASAM" : "BECA18"); setExams([]); setCourses([]); setTopics([]); }} />
    <p className="mut sm" style={{ margin: 0 }}>{X.rule}</p>
    <div className="modes">
      <button data-tour="rapido" onClick={() => onStart("SIMULACRO", pick(real(bank.list), 10))}><b>Rápido</b>10 preguntas de todos los cursos, {Math.round((10 * X.seconds) / 60)} minutos</button>
      <button data-tour="completo" onClick={full}><b>Examen completo</b>{X.total} preguntas de un examen real, {type === "UNASAM" ? "3 horas" : "2 horas"}</button>
      <button data-tour="errores" disabled={!due.length && !errors.length} onClick={() => review(due.length ? due : errors)}><b>Repasar errores</b>{due.length ? `${due.length} para hoy` : errors.length ? `${errors.length} pendientes` : "Aparecen después de tu primer simulacro"}</button>
    </div>
    {type === "BECA18" && <BecaCalculator level={P?.ready ? P.points(P.p) : null} />}
    <details data-tour="elegir" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}><summary><h3>Elegir curso, tema y cantidad</h3></summary>
    <div className="setup">
      <div>
        <h3>{type === "UNASAM" ? "Semestre" : "Convocatoria"}</h3><Chips label="Semestre o convocatoria" items={["Todos", ...names.map(short)]} isOn={(x) => (x === "Todos" ? !exams.length : exams.some((e) => short(e) === x))} onPick={(x) => setExams(x === "Todos" ? [] : toggle(exams, names.find((e) => short(e) === x)!))} />
        <h3>Modo</h3><Chips label="Modo" items={["Simulacro", "Práctica"]} isOn={(x) => (x === "Simulacro") === (mode === "SIMULACRO")} onPick={(x) => setMode(x === "Simulacro" ? "SIMULACRO" : "PRACTICA")} />
        <h3>Curso</h3><Chips label="Curso" items={["Todos", ...allCourses]} isOn={(x) => (x === "Todos" ? !courses.length : courses.includes(x))} onPick={(x) => setCourses(x === "Todos" ? [] : toggle(courses, x))} />
        <h3>Tema</h3>{courseTopics.length ? <Chips label="Tema" items={courseTopics} isOn={(x) => tp.includes(x)} onPick={(x) => setTopics(toggle(tp, x))} /> : <p className="mut sm">Elige un curso para ver sus temas.</p>}
        <h3>Dificultad</h3><Chips label="Dificultad" items={LEVELS.slice(1)} isOn={(x) => levels.includes(x)} onPick={(x) => setLevels(toggle(levels, x))} />
      </div>
      <div className="card">
        <h3>Cantidad de preguntas</h3><div className="big">{n}</div>
        <label htmlFor="count" className="mut">{pool.length ? `${pool.length} disponibles con estos filtros` : "No hay preguntas con esos filtros. Quita alguno."}</label>
        <input id="count" type="range" min={1} max={Math.max(max, 1)} value={Math.max(n, 1)} disabled={!max} onChange={(e) => setCount(+e.target.value)} />
        <div style={{ marginBottom: -20 }}><Chips label="Cantidades frecuentes" items={X.presets.filter((x) => x <= max)} isOn={(x) => x === n} onPick={setCount} /></div>
        <p className="sm" style={{ margin: 0 }}>{mode === "SIMULACRO" ? `Tiempo: ${Math.max(1, Math.round((n * X.seconds) / 60))} minutos, al ritmo del examen real. Las soluciones salen al final.` : "Sin límite de tiempo. Ves la solución después de cada respuesta."}</p>
        <button className="go" disabled={!n} onClick={() => onStart(mode, pick(pool, n))}>Empezar</button>
        <button disabled={!favs.length} onClick={() => review(favs)}>Mis favoritas ({favs.length})</button>
      </div>
    </div></details>
  </>);
}
