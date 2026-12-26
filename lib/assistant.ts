import type { Attempt, ExamType, Profile, Question } from "./types";
import { CAREERS, EXAMS, real, refOf } from "./exams";
import { forecast, groupBy } from "./stats";
import { FAQ, clean, scoreFaq } from "./faq";
import { needed } from "@/components/goal-sheet";
import { BECA_DEFAULT, becaCalc } from "./beca";
import { dueReview } from "./review";
import { PROCESSES, SCORES, maxScore } from "./score-history";

/** Respuesta del asistente. No usa IA: reconoce la intención por palabras y contesta con datos revisados o del propio alumno. */
export type Reply = { text: string[]; source?: string; question?: Question; practice?: { label: string; ids: number[] }; options?: string[]; link?: { href: string; label: string }; miss?: boolean };
type Env = { profile: Profile; history: Attempt[]; banks: Record<ExamType, { list: Question[]; by: Map<number, Question> }>; type: ExamType };
const has = (q: string, ...w: string[]) => w.some((x) => q.includes(x));
export const STARTERS = ["¿Cuánto me falta para mi meta?", "¿En qué debo mejorar?", "¿Cuál es el puntaje mínimo?", "Pregunta 22 de 2025-I", "Practicar MCM y MCD"];

export function reply(input: string, E: Env): Reply {
  const q = clean(input).trim(), all = [...E.banks.UNASAM.list, ...E.banks.BECA18.list];
  if (!q) return { text: ["Escribe tu pregunta."], options: STARTERS };
  const type: ExamType = has(q, "beca", "pronabec") ? "BECA18" : has(q, "unasam") ? "UNASAM" : E.type, bank = E.banks[type];

  // 1. Una pregunta concreta: "pregunta 22 de 2025-I"
  const num = q.match(/(?:pregunta|problema|numero|n[°º.]?)\s*(\d{1,2})\b/), year = q.match(/20(1[7-9]|2[3-6])(?:\s*-?\s*(ii|i|2|1)\b)?/);
  if (num) {
    const sem = year?.[2]?.replace("2", "II").replace("1", "I").toUpperCase(), name = year ? (sem ? `UNASAM 20${year[1]}-${sem}` : `Beca 18 20${year[1]}`) : null;
    if (!name) return { text: [`¿De qué examen es la pregunta ${num[1]}?`], options: [...new Set(real(all).map((x) => x.examName))].map((e) => `Pregunta ${num[1]} de ${e}`) };
    const f = all.find((x) => x.examName === name && x.numero === +num[1]);
    return f ? { text: [`${refOf(f)}. ${f.curso}: ${f.tema}.`], question: f } : { text: [`No tengo esa pregunta. Los exámenes disponibles son: ${[...new Set(real(all).map((x) => x.examName))].join(", ")}.`] };
  }
  // 2. Datos del alumno
  const P = forecast(E.history, bank.by, type), X = EXAMS[type];
  if (has(q, "me falta", "mi meta", "mi puntaje", "mi pronostico", "voy a ingresar", "llego a", "alcanzo")) {
    const car = E.profile.carrera && CAREERS[E.profile.carrera] ? E.profile.carrera : "Ingeniería Civil", B = becaCalc({ ...BECA_DEFAULT, ...E.profile.beca });
    const goal = type === "UNASAM" ? CAREERS[car][0] : Math.max(B.target, B.m.minimo), what = type === "UNASAM" ? `el último ingresante de ${car} en 2026-I` : `tu objetivo en ${B.m.nombre}`;
    if (!P.ready) return { text: [`Tu meta es ${goal} de ${X.total * X.ok}, ${what}: unos ${needed(goal, type, 1)} aciertos de ${X.total}.`, `Para estimar cuánto te falta necesito ${4 - P.used.length} simulacros más de 10 o más preguntas.`] };
    const d = needed(goal, type, P.er) - Math.round(P.p * X.total);
    return { text: [`Tu pronóstico es ${P.points(P.lo)} a ${P.points(P.hi)} puntos de ${P.max}. Tu meta es ${goal}, ${what}.`, d > 0 ? `Te faltan unos ${d} aciertos más en un examen de ${X.total}.` : "Hoy tu pronóstico ya la alcanza. No es una garantía: el corte cambia en cada proceso."] };
  }
  if (has(q, "mejorar", "reforzar", "debil", "fallo", "fallando", "en que estoy mal", "que estudio", "que debo estudiar")) {
    const A = E.history.filter((h) => h.type === type).flatMap((h) => h.answers).filter((x) => bank.by.get(x.n) && !bank.by.get(x.n)!.claveDudosa), g = groupBy(A, bank.by, (z) => z.tema).filter((z) => z.n >= 2 && z.p < 0.6).sort((a, b) => a.p - b.p || b.n - a.n).slice(0, 4);
    if (!A.length) return { text: ["Todavía no tengo resultados tuyos. Haz el diagnóstico de 10 preguntas en Inicio y te digo por dónde empezar."] };
    if (!g.length) return { text: ["Por ahora ningún tema con dos o más preguntas está por debajo de 60%. Sigue practicando para confirmarlo."] };
    const due = dueReview(E.history, bank.by);
    return { text: ["Estos temas te están costando más:", ...g.map((z) => `${z.k}: ${z.ok} de ${z.n}.`)], practice: due.length ? { label: `Repasar ${Math.min(20, due.length)} errores de hoy`, ids: due.slice(0, 20) } : { label: "Practicar estos temas", ids: bank.list.filter((z) => g.some((t) => t.k === z.tema)).slice(0, 15).map((z) => z.id) } };
  }
  if (has(q, "puntaje mas alto", "puntaje maximo", "maximo puntaje", "mayor puntaje", "historial de puntaje", "puntajes de")) {
    const found = Object.keys(SCORES).find((c) => { const w = clean(c).split(" ").filter((x) => x.length > 3 && x !== "ingenieria"); return w.some((x) => q.includes(x)); }), car = found ?? (E.profile.carrera && SCORES[E.profile.carrera] ? E.profile.carrera : "Ingeniería Civil"), R = SCORES[car], b = R.reduce((a, r, i) => (r[1] > R[a][1] ? i : a), 0), l = R.length - 1;
    return { text: [`${car}: en ${PROCESSES[l].id} el puntaje más alto fue ${R[l][1]} y el del último ingresante ${R[l][0]}, de ${maxScore(PROCESSES[l])} posibles.`, `El más alto desde 2016 fue ${R[b][1]} de ${maxScore(PROCESSES[b])}, en ${PROCESSES[b].id}. Cada pregunta vale 4 puntos como máximo.`], source: "Panel estadístico de admisión, DAAE UNASAM", link: { href: "/puntajes", label: "Ver la línea de tiempo" } };
  }
  // 3. Un tema o curso: "practicar MCM y MCD"
  const faq = scoreFaq(input), words = q.split(/[^a-z0-9]+/).filter((x) => x.length > 2);
  const topic = [...new Set(bank.list.flatMap((z) => [z.tema, z.curso]))].map((t) => { const c = clean(t).split(/[^a-z0-9]+/).filter((x) => x.length > 2); return { t, s: c.length ? c.filter((x) => words.some((w) => w === x || (x.length > 5 && w.slice(0, -1) === x.slice(0, w.length - 1) && w.length > 5))).length / c.length : 0 }; }).sort((a, b) => b.s - a.s)[0];
  const wants = has(q, "practica", "ejercicio", "explica", "ensena", "tema", "ejemplo", "como se resuelve", "preguntas de");
  if (topic?.s >= 0.5 && (wants || !faq.length || faq[0].s < 5)) {
    const L = bank.list.filter((z) => z.tema === topic.t || z.curso === topic.t), easy = [...L].filter((z) => !z.claveDudosa).sort((a, b) => a.dificultad - b.dificultad || b.solucion.length - a.solucion.length)[0];
    if (easy) return { text: [`${topic.t}: ${L.length} ${L.length === 1 ? "pregunta" : "preguntas"} en los exámenes de ${X.name}. Este es un ejemplo resuelto.`], question: easy, practice: { label: `Practicar ${Math.min(10, L.length)} de ${topic.t}`, ids: L.slice(0, 10).map((z) => z.id) } };
  }
  // 4. Preguntas frecuentes
  if (faq.length) return { text: [faq[0].f.a], source: faq[0].f.source, options: faq.slice(1, 3).map((x) => x.f.q) };
  return { miss: true, text: ["No tengo una respuesta revisada para eso, y prefiero no inventarla. Prueba con una de estas, o consulta la web oficial de UNASAM o PRONABEC."], options: STARTERS };
}
export const FAQ_COUNT = FAQ.length;
