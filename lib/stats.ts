import type { Answer, Attempt, ExamType, Question } from "./types";
import { EXAMS } from "./exams.ts";

export type By = Map<number, Question>;
export type Group = { k: string; n: number; ok: number; s: number; p: number };

export function groupBy(answers: Answer[], by: By, key: (q: Question) => string): Group[] {
  const g = new Map<string, Group>();
  for (const x of answers) {
    const q = by.get(x.n); if (!q) continue;
    const k = key(q), z = g.get(k) ?? { k, n: 0, ok: 0, s: 0, p: 0 };
    z.n++; z.s += x.s; if (x.a === q.key) z.ok++;
    g.set(k, z);
  }
  return [...g.values()].map((z) => ({ ...z, p: z.ok / z.n })).sort((a, b) => b.p - a.p || b.n - a.n);
}

/** Intervalo de Wilson al 95% para la proporción de aciertos. */
export function wilson(k: number, n: number): [number, number] {
  const z = 1.96, p = k / n, d = 1 + (z * z) / n, c = (p + (z * z) / (2 * n)) / d;
  const m = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [c - m, c + m];
}

/** Cuenta buenas, malas y en blanco. Las preguntas con clave dudosa no cuentan. */
export function score(answers: Answer[], by: By, type: ExamType) {
  const r = answers.filter((x) => by.get(x.n) && !by.get(x.n)!.claveDudosa);
  const ok = r.filter((x) => x.a === by.get(x.n)!.key).length, blank = r.filter((x) => x.a === null).length;
  const bad = r.length - ok - blank, X = EXAMS[type];
  return { valid: r, n: r.length, ok, bad, blank, points: ok * X.ok - bad * X.no, max: r.length * X.ok };
}

export type Forecast = {
  used: { at: number; n: number; k: number }[]; ready: boolean;
  p: number; lo: number; hi: number; er: number; slope: number; slopeSd: number;
  points: (q: number) => number; max: number;
};

/**
 * Pronóstico: regresión bayesiana lineal sobre el logit de aciertos, con más peso a los simulacros largos.
 * Con pocos simulacros por alumno es más estable que ARIMA o los modelos de árboles.
 */
export function forecast(history: Attempt[], by: By, type: ExamType): Forecast {
  const X = EXAMS[type];
  const A = history.filter((h) => h.mode === "SIMULACRO" && h.type === type).map((h) => {
    const s = score(h.answers, by, type); return { at: h.at, n: s.n, k: s.ok, er: s.bad };
  }).filter((x) => x.n >= 8).sort((a, b) => a.at - b.at).slice(-20);
  const m = A.length, base = { used: A, max: X.total * X.ok };
  if (m < 4) return { ...base, ready: false, p: 0, lo: 0, hi: 0, er: 0, slope: 0, slopeSd: 1, points: () => 0 };
  let a11 = 1 / 4, a12 = 0, a22 = 1 / 0.0144, c1 = 0, c2 = 0;
  A.forEach((x, i) => {
    const y = Math.log((x.k + 0.5) / (x.n - x.k + 0.5)), w = 1 / (1 / (x.k + 0.5) + 1 / (x.n - x.k + 0.5) + 0.04), t = i - m;
    a11 += w; a12 += w * t; a22 += w * t * t; c1 += w * y; c2 += w * t * y;
  });
  const det = a11 * a22 - a12 * a12, mu = (a22 * c1 - a12 * c2) / det, slope = (a11 * c2 - a12 * c1) / det;
  const f = (z: number) => 1 / (1 + Math.exp(-z)), p = f(mu), sd = Math.sqrt(a22 / det + 0.04 + 1 / (X.total * p * (1 - p)));
  const notOk = A.reduce((s, x) => s + x.n - x.k, 0) || 1, er = A.reduce((s, x) => s + x.er, 0) / notOk;
  return { ...base, ready: true, p, er, lo: f(mu - 1.28 * sd), hi: f(mu + 1.28 * sd), slope, slopeSd: Math.sqrt(a11 / det),
    points: (q) => Math.max(0, Math.round(X.total * (X.ok * q - X.no * (1 - q) * er))) };
}

const phi = (z: number) => {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2) * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - d : d;
};
/** Probabilidad, según el modelo, de llegar a un puntaje en un examen UNASAM. */
export function chance(P: Forecast, cut: number) {
  const lg = (x: number) => Math.log(x / (1 - x)), sd = (lg(P.hi) - lg(P.lo)) / 2.56, need = (cut / 80 + 0.5 * P.er) / (4 + 0.5 * P.er);
  return 1 - phi((lg(need) - lg(P.p)) / sd);
}

/** Preguntas cuya última respuesta fue incorrecta o quedó en blanco. */
export function pendingErrors(history: Attempt[], by: By): number[] {
  const last = new Map<number, boolean>();
  [...history].sort((a, b) => a.at - b.at).forEach((h) => h.answers.forEach((x) => { const q = by.get(x.n); if (q) last.set(x.n, x.a === q.key); }));
  return [...last].filter(([, ok]) => !ok).map(([n]) => n);
}
