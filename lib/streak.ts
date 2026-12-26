import type { Attempt } from "./types";

const DAY = 864e5;
/** Número de semana, de lunes a domingo, en la hora del equipo. */
const weekOf = (t: number) => { const d = new Date(t); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY + 3) / 7); };

/** Semanas seguidas con al menos una práctica. La semana en curso no rompe la racha: todavía hay tiempo. */
export function weekStreak(history: Attempt[], now = Date.now()): { weeks: number; thisWeek: boolean } {
  const seen = new Set(history.map((h) => weekOf(h.at))), w = weekOf(now), thisWeek = seen.has(w);
  let weeks = 0; for (let i = thisWeek ? w : w - 1; seen.has(i); i--) weeks++;
  return { weeks, thisWeek };
}
