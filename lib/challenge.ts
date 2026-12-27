import type { Attempt, ExamType } from "./types";
import { EXAMS } from "./exams.ts";
import { SITE } from "./site.ts";

/** Reto: las mismas preguntas y el resultado de quien reta. No lleva nombre, correo ni respuestas. */
export type Challenge = { type: ExamType; ids: number[]; ok: number };
export const MAX_CHALLENGE = 20;

export const challengeUrl = (c: Challenge) => `${SITE.url}/probar?reto=${c.type === "UNASAM" ? "u" : "b"}${c.ok}-${c.ids.map((n) => n.toString(36)).join(".")}`;
/** Lee el reto de la dirección. Cualquiera puede editarla, así que se descarta lo que no cuadre. */
export function readChallenge(search: string): Challenge | null {
  const m = /^([ub])(\d{1,2})-([0-9a-z]{1,4}(?:\.[0-9a-z]{1,4}){0,19})$/.exec(new URLSearchParams(search).get("reto") ?? ""); if (!m) return null;
  const ids = [...new Set(m[3].split(".").map((x) => parseInt(x, 36)))], ok = +m[2];
  return ok <= ids.length ? { type: m[1] === "u" ? "UNASAM" : "BECA18", ids, ok } : null;
}
/** Mensaje para compartir. Con muchas preguntas no hay reto: el amigo recibe la prueba de 10. */
export function shareText(h: Attempt, ok: number) {
  const n = h.answers.length, name = EXAMS[h.type].name.replace(", Área A", ""), can = n <= MAX_CHALLENGE;
  return `Acerté ${ok} de ${n} en preguntas de ${name}. ¿Cuántas aciertas tú? ${can ? "Son las mismas, sin crear cuenta" : "Prueba 10 gratis, sin crear cuenta"}: ${can ? challengeUrl({ type: h.type, ids: h.answers.map((x) => x.n), ok }) : SITE.url + "/probar"}`;
}
