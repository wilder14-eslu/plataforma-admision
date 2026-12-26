"use client";
import { useMemo, useState } from "react";
import type { ExamType, Task } from "@/lib/types";
import type { Bank } from "@/lib/bank";
import { EXAMS, toggle } from "@/lib/exams";
import { addDays, day, iso } from "@/lib/plan";
import { useSession } from "./session";
import { Chips } from "./ui";

/** Formulario para programar: cursos, día, hora, cantidad y repetición semanal. */
export function DailyForm({ type, setType, bank, onSaved }: { type: ExamType; setType: (t: ExamType) => void; bank: Bank; onSaved: (n: number) => void }) {
  const s = useSession(), today = iso(new Date());
  const [courses, setCourses] = useState<string[]>([]), [topic, setTopic] = useState(""), [date, setDate] = useState(today), [time, setTime] = useState("18:00"), [n, setN] = useState(3), [weeks, setWeeks] = useState(1), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const all = useMemo(() => [...new Set(bank.list.filter((q) => !q.claveDudosa).map((q) => q.curso))], [bank]);
  const topics = useMemo(() => [...new Set(bank.list.filter((q) => q.curso === courses[0] && !q.claveDudosa).map((q) => q.tema))].sort((a, b) => a.localeCompare(b, "es")), [bank, courses]);
  const available = bank.list.filter((q) => courses.includes(q.curso) && !q.claveDudosa && (!topic || q.tema === topic)).length;
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg("");
    if (!courses.length) return setMsg("Elige al menos un curso.");
    const tasks: Task[] = Array.from({ length: weeks }, (_, i) => ({ id: crypto.randomUUID(), type, courses, topic: topic || null, date: iso(addDays(day(date), 7 * i)), time, n }));
    setBusy(true);
    try { await s.addTasks(tasks); setCourses([]); setTopic(""); onSaved(tasks.length); } catch { setMsg("No se pudo guardar. Revisa tu conexión."); } finally { setBusy(false); }
  };
  return <form onSubmit={save}>
    {s.profile!.meta === "AMBOS" && <Chips label="Examen" items={Object.values(EXAMS).map((x) => x.name)} isOn={(x) => x === EXAMS[type].name} onPick={(x) => { setType(x === EXAMS.UNASAM.name ? "UNASAM" : "BECA18"); setCourses([]); setTopic(""); }} />}
    <div data-tour="cursos"><p className="sm" style={{ margin: 0 }}>Cursos</p>
    <Chips label="Cursos" items={all} isOn={(x) => courses.includes(x)} onPick={(x) => { setCourses(toggle(courses, x)); setTopic(""); }} /></div>
    {courses.length === 1 && <label style={{ marginBottom: 14 }}>Tema<select value={topic} onChange={(e) => setTopic(e.target.value)}><option value="">Todos los temas</option>{topics.map((t) => <option key={t}>{t}</option>)}</select></label>}
    <div className="grid2" data-tour="cuando">
      <label>Día<input type="date" required min={today} value={date} onChange={(e) => setDate(e.target.value)} /></label>
      <label>Hora<input type="time" required value={time} onChange={(e) => setTime(e.target.value)} /></label>
      <label>Ejercicios<select value={n} onChange={(e) => setN(+e.target.value)}>{[1, 3, 5, 10].map((x) => <option key={x} value={x}>{x}</option>)}</select></label>
      <label>Repetir<select value={weeks} onChange={(e) => setWeeks(+e.target.value)}><option value={1}>Solo ese día</option><option value={4}>Cada semana, 4 semanas</option><option value={8}>Cada semana, 8 semanas</option></select></label>
    </div>
    {courses.length > 0 && available < n && <p className="mut sm" style={{ marginTop: 10 }}>De ese tema hay {available === 1 ? "1 ejercicio" : `${available} ejercicios`}: el bot enviará {available === 1 ? "ese" : "esos"}.</p>}
    {msg && <p className="not" role="alert" style={{ marginTop: 12 }}>{msg}</p>}
    <button className="go" data-tour="programar" disabled={busy} style={{ marginTop: 16 }}>Programar</button>
  </form>;
}
