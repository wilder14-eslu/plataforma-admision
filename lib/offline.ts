import type { ExamInfo, Question } from "./types";
export const canOffline = () => typeof caches !== "undefined" && "serviceWorker" in navigator;
/** Hoja de estilo y letras de las fórmulas. */
const KATEX = ["katex.min.css", ...["Main-Regular", "Main-Bold", "Main-Italic", "Math-Italic", "AMS-Regular", "Size1-Regular", "Size2-Regular", "Size3-Regular", "Size4-Regular"].map((f) => `fonts/KaTeX_${f}.woff2`)].map((f) => "/katex/" + f);
/** Guarda en el equipo los datos y todas las capturas de un examen. */
export async function saveExam(e: ExamInfo, onStep: (done: number, total: number) => void) {
  const url = `/datos/${e.id}.json`, r = await fetch(url), d = (await r.clone().json()) as { preguntas: Question[] };
  await (await caches.open("cumbre-datos-5")).put(url, r);
  const urls = [...new Set([...(d.preguntas.some((q) => q.texto) ? KATEX : []), ...d.preguntas.flatMap((q) => [...(q.texto || !q.captura ? [] : [q.captura.src]), ...(!q.lectura ? [] : q.lectura.texto ? [...q.lectura.texto.matchAll(/src="([^"]+)"/g)].map((m) => m[1]) : [q.lectura.src, ...(q.lectura.angosta ? [q.lectura.angosta.src] : [])])])])], c = await caches.open("cumbre-capturas-3");
  let done = 0;
  for (let i = 0; i < urls.length; i += 6) {
    await Promise.all(urls.slice(i, i + 6).map(async (u) => { if (!(await c.match(u))) { const x = await fetch(u); if (!x.ok) throw new Error(u); await c.put(u, x); } onStep(++done, urls.length); }));
  }
  localStorage.setItem("adm.sinInternet2." + e.id, "1");
}
export const isSaved = (id: string) => { try { return localStorage.getItem("adm.sinInternet2." + id) === "1"; } catch { return false; } };
