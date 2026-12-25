import type { Answer, Attempt, ExamType, Question, Task } from "./types";
import { shuffle } from "./exams.ts";
import { clean } from "./faq.ts";

/** Práctica en curso. La conversación se dibuja a partir de este estado, así funciona igual en la web o en otro canal. */
export type DailyRun = { id: string; ids: number[]; i: number; r: Answer[]; hints: number[]; t: number };
export const dailyKey = (user: string) => `adm.${user}.diario`;

export const when = (t: Pick<Task, "date" | "time">) => { const [a, b, c] = t.date.split("-").map(Number), [h, m] = t.time.split(":").map(Number); return new Date(a, b - 1, c, h, m); };
export const courseText = (t: Task) => t.topic ?? new Intl.ListFormat("es", { type: "conjunction" }).format(t.courses);
export const whenText = (t: Task) => when(t).toLocaleString("es-PE", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false });

/** Cada práctica terminada se guarda como un resultado con el mismo id: así se sabe cuáles faltan, aun sin conexión. */
export function agenda(tasks: Task[], history: Attempt[], now = Date.now()) {
  const done = new Set(history.map((h) => h.id)), open = tasks.filter((t) => !done.has(t.id)).sort((a, b) => +when(a) - +when(b));
  return {
    due: open.filter((t) => +when(t) <= now && now - +when(t) < 7 * 864e5).reverse(), // la más reciente primero
    next: open.filter((t) => +when(t) > now),
  };
}

/** Reparte entre los cursos elegidos. Primero lo que nunca respondió, luego lo que falló y al final lo que ya sabe. */
export function taskQuestions(t: Task, bank: Question[], by: Map<number, Question>, history: Attempt[]): number[] {
  const last = new Map<number, number>();
  [...history].sort((a, b) => a.at - b.at).forEach((h) => h.answers.forEach((x) => last.set(x.n, x.a === by.get(x.n)?.key ? 2 : 1)));
  const lists = t.courses.map((c) => shuffle(bank.filter((q) => q.curso === c && !q.claveDudosa && (!t.topic || q.tema === t.topic))).sort((a, b) => (last.get(a.id) ?? 0) - (last.get(b.id) ?? 0)));
  const out: number[] = [];
  for (let k = 0; out.length < t.n && lists.some((l) => l.length > k); k++) for (const l of lists) if (l[k] && out.length < t.n) out.push(l[k].id);
  return out;
}

/** La pista es el primer paso de la solución. Solo si quedan al menos dos pasos más por hacer. */
export const hintOf = (q: Question) => { const p = q.solucion.split("</p><p>"); return p.length >= 3 ? p[0] : null; };

export type Said = { kind: "answer"; a: number } | { kind: "fail" | "hint" | "next" | "solved" | "unknown" };
/** Entiende lo que escribe el alumno: "C", "me salió la b", "no pude", "una pista", "siguiente". */
export function understand(text: string, options: number): Said {
  const q = clean(text).replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  if (/\b(pista|ayuda|ayudame)\b/.test(q)) return { kind: "hint" };
  if (/^no\b|\bno (me|lo|pude|puedo|se|entiendo|entendi|logre|salio)\b|\b(me rindo|ni idea)\b/.test(q)) return { kind: "fail" };
  const m = q.match(/^(?:(?:ya|si|creo|que|me|salio|sale|sali|es|la|marco|marque|respuesta|alternativa|opcion|letra|clave) )*([a-e])$/);
  if (m && "abcde".indexOf(m[1]) < options) return { kind: "answer", a: "abcde".indexOf(m[1]) };
  if (/\b(siguiente|sigue|sigamos|continuar|continua|otra|otro|ok|dale|entendido|entendi)\b/.test(q)) return { kind: "next" };
  if (/\b(si|ya|listo|logre|termine|resuelto|resolvi|salio)\b/.test(q)) return { kind: "solved" };
  return { kind: "unknown" };
}

const esc = (s: string) => s.replace(/([\\;,])/g, "\\$1").replace(/\n/g, "\\n");
const stamp = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}00`;
const length = (t: Task) => Math.max(15, t.n * 5) * 6e4;
/** Archivo de calendario: el celular avisa a la hora exacta aunque la web esté cerrada, sin servidor ni costo. */
export function calendarFile(tasks: Task[], url: string) {
  const now = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Practica diaria//ES", ...tasks.flatMap((t) => ["BEGIN:VEVENT", `UID:${t.id}`, `DTSTAMP:${now}`, `DTSTART:${stamp(when(t))}`, `DTEND:${stamp(new Date(+when(t) + length(t)))}`,
    `SUMMARY:${esc(`Práctica: ${courseText(t)}`)}`, `DESCRIPTION:${esc(`${t.n} ejercicios. Ábrelos aquí: ${url}`)}`, `URL:${url}`, "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(`Práctica: ${courseText(t)}`)}`, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT"]), "END:VCALENDAR", ""].join("\r\n");
}
export function googleLink(t: Task, url: string) {
  const p = new URLSearchParams({ action: "TEMPLATE", text: `Práctica: ${courseText(t)}`, dates: `${stamp(when(t))}/${stamp(new Date(+when(t) + length(t)))}`, ctz: Intl.DateTimeFormat().resolvedOptions().timeZone, details: `${t.n} ejercicios. Ábrelos aquí: ${url}` });
  return "https://calendar.google.com/calendar/render?" + p;
}
export const typeName = (t: ExamType) => (t === "UNASAM" ? "UNASAM" : "Beca 18");
