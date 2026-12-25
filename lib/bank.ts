import type { ExamInfo, ExamType, Question } from "./types";
import index from "@/public/datos/indice.json";

export const EXAM_LIST = index as ExamInfo[];
export type Bank = { list: Question[]; by: Map<number, Question> };

const cache = new Map<ExamType, Promise<Bank>>();

/** Descarga solo los exámenes del tipo pedido. Las capturas se cargan después, una por una. */
export function loadBank(type: ExamType): Promise<Bank> {
  let p = cache.get(type);
  if (!p) {
    p = Promise.all(EXAM_LIST.filter((e) => e.tipo === type).map(async (e) => {
      const r = await fetch(`/datos/${e.id}.json`);
      if (!r.ok) throw new Error("No se pudo cargar " + e.nombre);
      const d = (await r.json()) as { preguntas: Question[] };
      return d.preguntas.map((q) => ({ ...q, key: "ABCDE".indexOf(q.clave), options: e.opciones, examId: e.id, examName: e.nombre, type }));
    })).then((all) => { const list = all.flat(); return { list, by: new Map(list.map((q) => [q.id, q])) }; });
    p.catch(() => cache.delete(type));
    cache.set(type, p);
  }
  return p;
}
