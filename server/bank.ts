import a from "@/public/datos/unasam-2026-ii.json"; import b from "@/public/datos/unasam-2026-i.json"; import c from "@/public/datos/unasam-2025-ii.json"; import d from "@/public/datos/unasam-2025-i.json";
import e from "@/public/datos/unasam-2024-ii.json"; import f from "@/public/datos/beca18-2025.json"; import g from "@/public/datos/beca18-2024.json"; import h from "@/public/datos/beca18-2023.json";
import i from "@/public/datos/unasam-2019-ii.json";
import j from "@/public/datos/unasam-2019-i.json"; import k from "@/public/datos/unasam-2018-ii.json"; import l from "@/public/datos/unasam-2018-i.json"; import m from "@/public/datos/unasam-2017-ii.json";
import p from "@/public/datos/unasam-practica.json";
import type { ExamType, Question } from "@/lib/types";
/** El mismo banco de la web, para el servidor. */
type File = { id: string; nombre: string; tipo: string; opciones: number; preguntas: unknown[] };
const all = ([a, b, c, d, e, i, j, k, l, m, p, f, g, h] as unknown as File[]).flatMap((x) => (x.preguntas as Question[]).map((q) => ({ ...q, key: "ABCDE".indexOf(q.clave), options: x.opciones, examId: x.id, examName: x.nombre, type: x.tipo as ExamType })));
export const byId = new Map(all.map((q) => [q.id, q]));
export const listOf = (t: ExamType) => all.filter((q) => q.type === t);
