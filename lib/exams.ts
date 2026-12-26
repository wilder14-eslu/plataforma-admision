import type { ExamType, Question } from "./types";

export const LETTERS = "ABCDE";
export const LEVELS = ["", "Fácil", "Media", "Difícil"];

export const EXAMS: Record<ExamType, { name: string; ok: number; no: number; seconds: number; total: number; presets: number[]; rule: string; full: string }> = {
  UNASAM: { name: "UNASAM, Área A", ok: 4, no: 0.5, seconds: 135, total: 80, presets: [10, 20, 40, 80],
    rule: "Ordinarios de Área A: 80 preguntas en 3 horas. Acierto +4, error -0.5, en blanco 0.",
    full: "Examen completo: 80 preguntas, 3 horas" },
  BECA18: { name: "Beca 18", ok: 2, no: 0, seconds: 120, total: 60, presets: [10, 20, 30, 60],
    rule: "Examen nacional de PRONABEC: 30 de matemática y 30 de lectura, 60 en 2 horas. Acierto +2, el error no resta.",
    full: "Simulacro nacional: 60 preguntas, 2 horas" },
};

/** Puntaje del último ingresante, ordinario 2026-I (resultados oficiales UNASAM), y número de ingresantes en esa lista. */
export const CAREERS: Record<string, [number, number]> = {
  "Arquitectura y Urbanismo": [115.25, 26], "Estadística e Informática": [103.1, 1], "Ingeniería Agrícola": [100.4, 7],
  "Ingeniería Agronómica": [107.6, 4], "Ingeniería Ambiental": [107.15, 27], "Ingeniería Civil": [169.7, 24],
  "Ingeniería de Industrias Alimentarias": [100.85, 5], "Ingeniería de Minas": [139.55, 27],
  "Ingeniería de Sistemas e Informática": [131.45, 27], "Ingeniería Industrial": [117.05, 21],
  "Ingeniería Sanitaria": [100.85, 8], "Matemática": [104.45, 4],
};
export const MIN_SCORE = 80;
export const UNASAM_DATE = "2027-02-28";

export const pct = (x: number) => Math.round(x * 100) + "%";
export const clock = (s: number) => {
  s = Math.max(0, Math.round(s));
  const two = (x: number) => String(x).padStart(2, "0");
  return (s >= 3600 ? Math.floor(s / 3600) + ":" : "") + two(Math.floor((s % 3600) / 60)) + ":" + two(s % 60);
};
export const shuffle = <T,>(list: T[]) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
export const toggle = <T,>(a: T[], x: T) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x]);
export const byReading = (a: Question, b: Question) => (a.lectura?.src ?? "").localeCompare(b.lectura?.src ?? "") || 0;

/** Ejercicios propios, para temas con pocas preguntas. Nunca entran en un simulacro ni pesan en el plan: no salieron en un examen. */
export const DRILLS = "unasam-practica";
export const real = (list: Question[]) => list.filter((q) => q.examId !== DRILLS);
/** De dónde sale la pregunta: "UNASAM 2026-I, pregunta 4" o "Ejercicio de práctica 4". */
export const refOf = (q: Question) => (q.examId === DRILLS ? `Ejercicio de práctica ${q.numero}, no salió en un examen` : `${q.examName}, pregunta ${q.numero}${q.adaptada ? " (adaptada)" : ""}`);

/** Elige n preguntas con la proporción de cursos del conjunto y deja juntas las que comparten lectura. */
export function pick(pool: Question[], n: number): number[] {
  const groups = new Map<string, Question[]>();
  pool.forEach((q) => groups.set(q.curso, [...(groups.get(q.curso) ?? []), q]));
  const G = [...groups.values()].map((a) => { const x = (a.length * n) / pool.length; return { a, x, k: Math.floor(x) }; });
  let left = n - G.reduce((s, g) => s + g.k, 0);
  [...G].sort((p, q) => q.x - q.k - (p.x - p.k)).forEach((g) => { if (left > 0 && g.k < g.a.length) { g.k++; left--; } });
  return G.flatMap(({ a, k }) => {
    if (a.every((q) => q.lectura)) {
      const texts = shuffle([...new Set(a.map((q) => q.lectura!.src))]);
      return texts.flatMap((t) => shuffle(a.filter((q) => q.lectura!.src === t))).slice(0, k);
    }
    return shuffle(a).slice(0, k).sort(byReading);
  }).map((q) => q.id);
}

/** Exámenes que están completos en el banco. Los antiguos tenían otro formato y solo aportan preguntas sueltas. */
export function fullExams(list: Question[], type: ExamType): string[] {
  const n = new Map<string, number>(); list.forEach((q) => n.set(q.examId, (n.get(q.examId) ?? 0) + 1));
  return [...n].filter(([, c]) => c === EXAMS[type].total).map(([id]) => id);
}
