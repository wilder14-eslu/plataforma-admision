import type { Attempt, Question } from "./types";
/** Días hasta el siguiente repaso, según cuántas veces seguidas se acertó después de fallar. */
export const STEPS = [1, 3, 7, 16];
/** Preguntas falladas que ya toca repasar. Salen de la lista tras acertarlas en los cuatro repasos. */
export function dueReview(history: Attempt[], by: Map<number, Question>, now = Date.now()): number[] {
  const m = new Map<number, { level: number; next: number }>();
  [...history].sort((a, b) => a.at - b.at).forEach((h) => h.answers.forEach((x) => {
    const q = by.get(x.n); if (!q || q.claveDudosa) return;
    const old = m.get(x.n);
    if (x.a !== q.key) m.set(x.n, { level: 0, next: h.at + STEPS[0] * 864e5 });
    // Acertar antes de tiempo no adelanta el calendario.
    else if (old && h.at >= old.next - 432e5) { const level = old.level + 1; m.set(x.n, { level, next: level < STEPS.length ? h.at + STEPS[level] * 864e5 : Infinity }); }
  }));
  return [...m].filter(([, v]) => v.next <= now).sort((a, b) => a[1].next - b[1].next).map(([n]) => n);
}
