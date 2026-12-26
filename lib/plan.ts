import type { Attempt, ExamType, Plan, Question } from "./types";
import { EXAMS, UNASAM_DATE, shuffle, byReading, fullExams, pick, real } from "./exams.ts";

export const DAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const day = (s: string) => { const [a, b, c] = s.split("-").map(Number); return new Date(a, b - 1, c); };
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const monday = (d: Date) => addDays(d, -((d.getDay() + 6) % 7));
export const daysBetween = (a: Date, b: Date) => Math.round((+b - +a) / 864e5);

export const defaultPlan = (type: ExamType): Plan => ({
  start: iso(new Date()), exam: type === "UNASAM" ? UNASAM_DATE : null, days: [1, 2, 3, 4, 5, 6], minutes: 60, sim: "CORTO", done: [],
});

export type Session = {
  date: string; d: Date; kind: "before" | "exam" | "after" | "rest" | "free" | "sim" | "study";
  n: number; min: number; review: number; course?: string; topic?: string;
};
type Weight = { c: string; k: string; q: number; n: number; ok: number; w: number };

/** Peso = preguntas del curso o tema en los exámenes por la tasa de error del alumno. */
function weights(bank: Question[], by: Map<number, Question>, history: Attempt[], before: number) {
  const C = new Map<string, Weight>(), T = new Map<string, Weight>();
  const add = (m: Map<string, Weight>, id: string, c: string, k: string) => { const z = m.get(id) ?? { c, k, q: 0, n: 0, ok: 0, w: 0 }; z.q++; m.set(id, z); };
  real(bank).forEach((q) => { if (q.claveDudosa) return; add(C, q.curso, q.curso, q.curso); add(T, q.curso + "|" + q.tema, q.curso, q.tema); });
  history.forEach((h) => { if (h.at < before) h.answers.forEach((x) => {
    const q = by.get(x.n); if (!q || q.claveDudosa) return;
    for (const z of [C.get(q.curso)!, T.get(q.curso + "|" + q.tema)!]) { z.n++; if (x.a === q.key) z.ok++; }
  }); });
  const w = (z: Weight) => ({ ...z, w: z.q * (1 - (z.ok + 2) / (z.n + 4)) });
  return { C: [...C.values()].map(w), T: [...T.values()].map(w) };
}

/** Sesiones de una semana. Se reparte desde el inicio del plan para que cursos y temas vayan rotando. */
export function week(P: Plan, type: ExamType, mon: Date, bank: Question[], by: Map<number, Question>, history: Attempt[]): Session[] {
  const X = EXAMS[type], ex = P.exam ? day(P.exam) : null, start = day(P.start);
  const cc: Record<string, number> = {}, tc: Record<string, number> = {}, perDay = Math.max(5, Math.floor((P.minutes * 60 * 0.7) / (X.seconds * 1.5)));
  const top = (list: Weight[], count: Record<string, number>, id: (z: Weight) => string) =>
    [...list].sort((a, b) => b.w / ((count[id(b)] ?? 0) + 1) - a.w / ((count[id(a)] ?? 0) + 1))[0];
  let out: Session[] = [];
  for (let w = monday(start), g = 0; w <= mon && g < 110; w = addDays(w, 7), g++) {
    const { C, T } = weights(bank, by, history, +w), days = Array.from({ length: 7 }, (_, i) => addDays(w, i));
    const study = days.filter((d) => d >= start && P.days.includes(d.getDay()) && (!ex || daysBetween(d, ex) > 1));
    const simDay = study.length > 1 ? study[study.length - 1] : null;
    out = days.map((d) => {
      const o: Session = { date: iso(d), d, kind: "free", n: 0, min: 0, review: 0 }, left = ex ? daysBetween(d, ex) : 99;
      if (d < start) o.kind = "before"; else if (left === 0) o.kind = "exam"; else if (left < 0) o.kind = "after"; else if (left === 1) o.kind = "rest";
      else if (!study.some((z) => +z === +d)) o.kind = "free";
      else if (simDay && +d === +simDay) {
        o.kind = "sim"; o.n = P.sim === "COMPLETO" ? X.total : Math.max(10, Math.min(X.total, Math.floor((P.minutes * 60) / X.seconds)));
        o.min = Math.round((o.n * X.seconds) / 60);
      } else {
        const c = top(C, cc, (z) => z.k); cc[c.k] = (cc[c.k] ?? 0) + 1;
        const id = (z: Weight) => c.k + "|" + z.k, t = top(T.filter((z) => z.c === c.k), tc, id); tc[id(t)] = (tc[id(t)] ?? 0) + 1;
        o.kind = "study"; o.course = c.k; o.topic = t.k; o.n = perDay; o.min = Math.round(P.minutes * 0.7); o.review = P.minutes - o.min;
      }
      return o;
    });
  }
  return out;
}

/** Preguntas de una sesión: primero el tema del día y las que el alumno aún no domina. */
export function sessionQuestions(o: Session, type: ExamType, bank: Question[], by: Map<number, Question>, history: Attempt[]): number[] {
  if (o.kind === "sim") {
    if (o.n < EXAMS[type].total) return pick(real(bank), o.n);
    const ids = fullExams(bank, type), one = ids[Math.floor(Math.random() * ids.length)];
    return bank.filter((q) => q.examId === one).sort((a, b) => a.numero - b.numero).map((q) => q.id);
  }
  const known = new Set<number>();
  history.forEach((h) => h.answers.forEach((x) => { if (x.a === by.get(x.n)?.key) known.add(x.n); else known.delete(x.n); }));
  const order = (a: Question[]) => shuffle(a).sort((x, y) => +known.has(x.id) - +known.has(y.id));
  const Q = bank.filter((q) => q.curso === o.course && !q.claveDudosa);
  return [...order(Q.filter((q) => q.tema === o.topic)), ...order(Q.filter((q) => q.tema !== o.topic))].slice(0, o.n).sort(byReading).map((q) => q.id);
}
