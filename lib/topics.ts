import type { Attempt, Question } from "./types";
import { DRILLS } from "./exams.ts";

export type TopicState = "nuevo" | "reforzar" | "bien" | "dominado";
export type Topic = { course: string; topic: string; total: number; seen: number; ok: number; state: TopicState; weight: number; exam: number };
export const STATE_TEXT: Record<TopicState, string> = { nuevo: "Sin ver", reforzar: "Por reforzar", bien: "Vas bien", dominado: "Dominado" };

/** Con menos preguntas no se puede afirmar que un tema está dominado. */
const ENOUGH = 3;
/** Volver a acertar el mismo día en que se falló no cuenta: la solución todavía está fresca. */
const WAIT = 12 * 36e5;

/** Estado de cada tema del examen. Cuenta cada pregunta una vez, con su último resultado válido. */
export function topicMap(bank: Question[], history: Attempt[]): Topic[] {
  const by = new Map(bank.filter((q) => !q.claveDudosa).map((q) => [q.id, q])), last = new Map<number, boolean>(), failed = new Map<number, number>();
  [...history].sort((a, b) => a.at - b.at).forEach((h) => h.answers.forEach((x) => {
    const q = by.get(x.n); if (!q) return;
    if (x.a !== q.key) { last.set(x.n, false); failed.set(x.n, h.at); }
    else if (h.at - (failed.get(x.n) ?? -Infinity) >= WAIT) last.set(x.n, true);
  }));
  const m = new Map<string, Topic>();
  by.forEach((q) => {
    const k = q.curso + "|" + q.tema, t = m.get(k) ?? { course: q.curso, topic: q.tema, total: 0, seen: 0, ok: 0, state: "nuevo" as const, weight: 0, exam: 0 };
    t.total++; if (q.examId !== DRILLS) t.exam++; if (last.has(q.id)) { t.seen++; if (last.get(q.id)) t.ok++; }
    m.set(k, t);
  });
  return [...m.values()].map((t) => {
    const p = t.seen ? t.ok / t.seen : 0;
    const state: TopicState = !t.seen ? "nuevo" : p < 0.6 ? "reforzar" : t.seen >= ENOUGH && p >= 0.8 ? "dominado" : "bien";
    // Cuánto aparece en los exámenes por cuánto se falla. Sin respuestas se supone la mitad.
    return { ...t, state, weight: t.exam * (1 - (t.ok + 1) / (t.seen + 2)) };
  }).sort((a, b) => b.exam - a.exam || a.topic.localeCompare(b.topic, "es"));
}

/** Los temas donde una hora de estudio rinde más. */
export const nextTopics = (map: Topic[], n = 3) => map.filter((t) => t.state !== "dominado").sort((a, b) => b.weight - a.weight).slice(0, n);

/** Preguntas de un tema: primero las falladas, luego las nuevas y al final las ya acertadas. */
export function topicQuestions(t: Pick<Topic, "course" | "topic">, bank: Question[], history: Attempt[], n = 10): number[] {
  const rank = new Map<number, number>();
  [...history].sort((a, b) => a.at - b.at).forEach((h) => h.answers.forEach((x) => { const q = bank.find((z) => z.id === x.n); if (q) rank.set(x.n, x.a === q.key ? 2 : 0); }));
  return bank.filter((q) => q.curso === t.course && q.tema === t.topic && !q.claveDudosa).sort((a, b) => (rank.get(a.id) ?? 1) - (rank.get(b.id) ?? 1)).slice(0, n)
    .sort((a, b) => (a.lectura?.src ?? "").localeCompare(b.lectura?.src ?? "")).map((q) => q.id);
}
