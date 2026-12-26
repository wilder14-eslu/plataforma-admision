import type { ExamInfo, Question } from "./types";
export const canOffline = () => typeof caches !== "undefined" && "serviceWorker" in navigator;
/** Guarda en el equipo los datos y todas las capturas de un examen. */
export async function saveExam(e: ExamInfo, onStep: (done: number, total: number) => void) {
  const url = `/datos/${e.id}.json`, r = await fetch(url), d = (await r.clone().json()) as { preguntas: Question[] };
  await (await caches.open("cumbre-datos-2")).put(url, r);
  const urls = [...new Set(d.preguntas.flatMap((q) => [q.captura.src, ...(q.lectura ? [q.lectura.src] : [])]))], c = await caches.open("cumbre-capturas-2");
  let done = 0;
  for (let i = 0; i < urls.length; i += 6) {
    await Promise.all(urls.slice(i, i + 6).map(async (u) => { if (!(await c.match(u))) { const x = await fetch(u); if (!x.ok) throw new Error(u); await c.put(u, x); } onStep(++done, urls.length); }));
  }
  localStorage.setItem("adm.sinInternet2." + e.id, "1");
}
export const isSaved = (id: string) => { try { return localStorage.getItem("adm.sinInternet2." + id) === "1"; } catch { return false; } };
