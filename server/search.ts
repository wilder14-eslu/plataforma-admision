import corpus from "./corpus.json";
/** f = fuente, r = parte de la fuente, t = texto, q = id de la pregunta si es una resolución. */
export type Piece = { f: string; r: string; t: string; q?: number };
const ALL = corpus as Piece[];
const STOP = new Set("a al algo como con cual cuales cuando cuanto cuantos cuanta de del donde el ella en entre es esa ese eso esta este esto hace hacer hay la las le lo los mas me mi mis muy no o para pero por porque puede puedo que quiero se segun ser si sin sobre son su sus te tengo tiene un una uno y ya yo explica explicame ayuda dime".split(" "));
export const words = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w)).map((w) => (w.length > 4 ? w.replace(/(es|s)$/, "") : w));

/** Palabras del alumno que el material dice de otro modo. */
const SAME: Record<string, string[]> = { tema: ["temario"], entran: ["temario"], tarde: ["hora", "ingreso"], calculadora: ["equipo", "electronico"], celular: ["equipo", "electronico"], nota: ["puntaje"], cupo: ["vacant"], plata: ["subvencion"], cubre: ["beneficio"], paga: ["beneficio"] };

// Índice BM25 en memoria. Se arma una sola vez, al despertar el servidor. El inicio de cada texto (fuente y título) pesa doble.
const docs = ALL.map((d) => words(`${d.f} ${d.r} ${d.t} ${d.t.slice(0, 90)}`)), avg = docs.reduce((s, d) => s + d.length, 0) / docs.length;
const index = new Map<string, Map<number, number>>();
docs.forEach((d, i) => d.forEach((w) => { const m = index.get(w) ?? new Map<number, number>(); m.set(i, (m.get(i) ?? 0) + 1); index.set(w, m); }));

/** "pregunta 35 de 2026-I" lleva directo a su resolución. */
function direct(query: string): Piece | undefined {
  const n = query.match(/(?:pregunta|problema|ejercicio|n[°º.]?)\s*(\d{1,2})\b/i), y = query.match(/20(1[7-9]|2[3-6])\s*-?\s*(ii|i)?\b/i); if (!n || !y) return;
  const f = y[2] ? `UNASAM 20${y[1]}-${y[2].toUpperCase()}` : `Beca 18 20${y[1]}`; return ALL.find((d) => d.q && d.f === f && d.r === `pregunta ${+n[1]}`);
}

/** Los textos más parecidos a la pregunta. Lista vacía si nada se relaciona de verdad. */
export function search(query: string, max = 6): Piece[] {
  const own = [...new Set(words(query))], W = new Map(own.map((w) => [w, 1])), S = new Map<number, { s: number; hit: number }>(), one = direct(query);
  own.forEach((w) => SAME[w]?.forEach((x) => words(x).forEach((y) => W.has(y) || W.set(y, 0.6))));
  const idf = (w: string) => { const n = index.get(w)?.size ?? 0; return Math.log(1 + (docs.length - n + 0.5) / (n + 0.5)); }, total = own.reduce((t, w) => t + idf(w), 0);
  for (const [w, k] of W) for (const [i, n] of index.get(w) ?? []) {
    const o = S.get(i) ?? { s: 0, hit: 0 }, v = idf(w) * k; o.s += (v * n * 2.2) / (n + 1.2 * (0.25 + (0.75 * docs[i].length) / avg)); o.hit += v; S.set(i, o);
  }
  // Se exige que coincida al menos un tercio de lo que distingue a la pregunta, y no más de dos trozos de la misma parte.
  const out: Piece[] = one ? [one] : [], per = new Map<string, number>();
  for (const [i, o] of [...S].sort((a, b) => b[1].s - a[1].s)) {
    if (out.length >= max) break; if (o.hit < total / 3 || o.s < 4 || ALL[i] === one) continue;
    const k = ALL[i].f + ALL[i].r, c = per.get(k) ?? 0; if (c >= 2) continue; per.set(k, c + 1); out.push(ALL[i]);
  }
  return out;
}
export const pieceOf = (question: number) => ALL.find((d) => d.q === question);
