import type { Attempt, BecaData, ExamType, Note, Plan, Profile, Task } from "./types";
import type { Bank } from "./bank";
import { score } from "./stats";
import { backend, hasBackend } from "./backend";
import { SITE } from "./site";

/** Lo que la web necesita guardar. Hay dos versiones: la base de Amplify y, sin AWS, este navegador. */
export interface Store {
  profile(): Promise<Profile | null>;
  saveProfile(p: Profile): Promise<void>;
  attempts(): Promise<Attempt[]>;
  addAttempt(a: Attempt, bank: Bank): Promise<void>;
  plans(): Promise<Partial<Record<ExamType, Plan>>>;
  savePlan(t: ExamType, p: Plan): Promise<void>;
  setDone(t: ExamType, date: string, done: boolean): Promise<void>;
  tasks(): Promise<Task[]>;
  addTasks(t: Task[]): Promise<void>;
  deleteTask(id: string): Promise<void>;
  waLink(): Promise<WaLink | null>;
  waCreate(permiso: "MAYOR" | "APODERADO"): Promise<WaLink>;
  waRemove(): Promise<void>;
  favorites(): Promise<number[]>;
  setFavorite(id: number, on: boolean): Promise<void>;
  notes(): Promise<Note[]>;
  addNote(n: Omit<Note, "id" | "at">): Promise<Note>;
  deleteNote(id: string): Promise<void>;
  reading(): Promise<Record<string, number>>;
  setReading(resource: string, page: number): Promise<void>;
  report(question: number, detail: string): Promise<void>;
  wipe(): Promise<void>;
}

export type WaLink = { code: string; number: string | null; at: number };
export const readLocal = <T,>(key: string, fallback: T): T => {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
};
export const writeLocal = (key: string, value: unknown) => {
  try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
};

export function localStore(user: string): Store {
  const k = (n: string) => `adm.${user}.${n}`;
  const get = async <T,>(n: string, f: T) => readLocal(k(n), f);
  const set = async (n: string, v: unknown) => { if (!writeLocal(k(n), v)) throw new Error("Este navegador no permite guardar datos."); };
  return {
    profile: () => get("perfil", null), saveProfile: (p) => set("perfil", p),
    attempts: () => get("simulacros", []), addAttempt: async (a) => set("simulacros", [...(await get<Attempt[]>("simulacros", [])), a]),
    plans: () => get("plan", {}), savePlan: async (t, p) => set("plan", { ...(await get("plan", {})), [t]: p }),
    setDone: async (t, date, on) => {
      const all = await get<Partial<Record<ExamType, Plan>>>("plan", {}), p = all[t]; if (!p) return;
      await set("plan", { ...all, [t]: { ...p, done: on ? [...new Set([...p.done, date])] : p.done.filter((x) => x !== date) } });
    },
    tasks: () => get("practicas", []), addTasks: async (t) => set("practicas", [...(await get<Task[]>("practicas", [])), ...t]),
    deleteTask: async (id) => set("practicas", (await get<Task[]>("practicas", [])).filter((x) => x.id !== id)),
    waLink: async () => null, waCreate: async () => { throw new Error("Solo con servidor"); }, waRemove: async () => {},
    favorites: () => get("favoritos", []),
    setFavorite: async (id, on) => { const f = (await get<number[]>("favoritos", [])).filter((x) => x !== id); await set("favoritos", on ? [...f, id] : f); },
    notes: () => get("notas", []),
    addNote: async (n) => { const x = { ...n, id: crypto.randomUUID(), at: Date.now() }; await set("notas", [x, ...(await get<Note[]>("notas", []))]); return x; },
    deleteNote: async (id) => set("notas", (await get<Note[]>("notas", [])).filter((x) => x.id !== id)),
    reading: () => get("lectura", {}), setReading: async (r, p) => set("lectura", { ...(await get("lectura", {})), [r]: p }),
    report: async (q, d) => set("reportes", [...(await get<unknown[]>("reportes", [])), { q, d, at: Date.now() }]),
    wipe: async () => { for (const n of ["perfil", "simulacros", "plan", "practicas", "favoritos", "notas", "lectura", "reportes"]) writeLocal(k(n), null); },
  };
}

type Result = { data: unknown; error: { message: string; code?: string } | null };
async function must<T>(q: PromiseLike<Result>): Promise<T> {
  const { data, error } = await q;
  if (error) throw Object.assign(new Error(error.message), { code: error.code });
  return data as T;
}

type AttemptRow = { id_cliente: string; tipo: ExamType; modo: Attempt["mode"]; preguntas: number[]; marcadas: number[]; segundos: number[]; fec_fin: string };

export function amplifyStore(): Store {
  // Se crea al primer uso: crear el cliente ya hace una consulta al servidor.
  const db = { from: (t: string) => backend().from(t) };
  return {
    async profile() {
      const r = await must<{ nombre: string; meta: Profile["meta"]; carrera: string | null; beca: Partial<BecaData> }[]>(db.from("perfil").select("nombre,meta,carrera,beca").limit(1));
      return r[0] ?? null;
    },
    async saveProfile(p) {
      // Si la fila existe se actualiza; si no, se crea. id_usuario lo pone la base.
      const done = await must<unknown[]>(db.from("perfil").update(p).neq("nombre", "").select("nombre"));
      if (!done.length) await must(db.from("perfil").insert({ ...p, consentimiento: SITE.consentVersion }));
    },
    async attempts() {
      const r = await must<AttemptRow[]>(db.from("simulacro").select("id_cliente,tipo,modo,preguntas,marcadas,segundos,fec_fin").order("fec_fin", { ascending: false }).limit(200));
      return r.reverse().map((x) => ({ id: x.id_cliente, at: +new Date(x.fec_fin), type: x.tipo, mode: x.modo,
        answers: x.preguntas.map((n, i) => ({ n, a: x.marcadas[i] < 0 ? null : x.marcadas[i], s: x.segundos[i] })) }));
    },
    async addAttempt(a, bank) {
      const s = score(a.answers, bank.by, a.type);
      const { error } = await db.from("simulacro").insert({
        id_cliente: a.id, tipo: a.type, modo: a.mode, buenas: s.ok, malas: s.bad, fec_fin: new Date(a.at).toISOString(),
        preguntas: a.answers.map((x) => x.n), marcadas: a.answers.map((x) => x.a ?? -1), segundos: a.answers.map((x) => Math.min(x.s, 32000)),
      });
      // 23505: ya se había guardado en un intento anterior.
      if (error && error.code !== "23505") throw Object.assign(new Error(error.message), { code: error.code });
    },
    async plans() {
      const [p, s] = await Promise.all([
        must<{ tipo: ExamType; fec_inicio: string; fec_examen: string | null; dias: number[]; minutos_dia: number; simulacro: Plan["sim"] }[]>(db.from("plan_estudio").select("tipo,fec_inicio,fec_examen,dias,minutos_dia,simulacro")),
        must<{ tipo: ExamType; fecha: string }[]>(db.from("sesion_plan").select("tipo,fecha")),
      ]);
      return Object.fromEntries(p.map((x) => [x.tipo, { start: x.fec_inicio, exam: x.fec_examen, days: x.dias, minutes: x.minutos_dia, sim: x.simulacro, done: s.filter((y) => y.tipo === x.tipo).map((y) => y.fecha) }]));
    },
    async savePlan(t, p) {
      const row = { fec_inicio: p.start, fec_examen: p.exam, dias: p.days, minutos_dia: p.minutes, simulacro: p.sim };
      const done = await must<unknown[]>(db.from("plan_estudio").update(row).eq("tipo", t).select("tipo"));
      if (!done.length) await must(db.from("plan_estudio").insert({ tipo: t, ...row }));
    },
    async setDone(t, fecha, on) {
      if (!on) { await must(db.from("sesion_plan").delete().eq("tipo", t).eq("fecha", fecha)); return; }
      const { error } = await db.from("sesion_plan").insert({ tipo: t, fecha });
      if (error && error.code !== "23505") throw new Error(error.message);
    },
    async tasks() {
      const r = await must<{ id_practica: string; tipo: ExamType; cursos: string[]; tema: string | null; fecha: string; hora: string; cantidad: number }[]>(db.from("practica_programada").select("id_practica,tipo,cursos,tema,fecha,hora,cantidad").order("fecha", { ascending: false }).limit(400));
      return r.map((x) => ({ id: x.id_practica, type: x.tipo, courses: x.cursos, topic: x.tema, date: x.fecha, time: x.hora.slice(0, 5), n: x.cantidad }));
    },
    async addTasks(t) { await must(db.from("practica_programada").insert(t.map((x) => ({ id_practica: x.id, tipo: x.type, cursos: x.courses, tema: x.topic, fecha: x.date, hora: x.time, cantidad: x.n })))); },
    async deleteTask(id) { await must(db.from("practica_programada").delete().eq("id_practica", id)); },
    async waLink() {
      const r = await must<{ codigo: string; numero: string | null; fec_codigo: string }[]>(db.from("vinculo_whatsapp").select("codigo,numero,fec_codigo").limit(1));
      return r[0] ? { code: r[0].codigo, number: r[0].numero, at: +new Date(r[0].fec_codigo) } : null;
    },
    async waCreate(permiso) {
      await must(db.from("vinculo_whatsapp").delete().neq("codigo", ""));
      const r = await must<{ codigo: string; fec_codigo: string }[]>(db.from("vinculo_whatsapp").insert({ aviso: SITE.consentVersion, permiso }).select("codigo,fec_codigo"));
      return { code: r[0].codigo, number: null, at: +new Date(r[0].fec_codigo) };
    },
    async waRemove() { await must(db.from("vinculo_whatsapp").delete().neq("codigo", "")); },
    async favorites() { return (await must<{ id_pregunta: number }[]>(db.from("favorito").select("id_pregunta"))).map((x) => x.id_pregunta); },
    async setFavorite(id, on) {
      if (!on) { await must(db.from("favorito").delete().eq("id_pregunta", id)); return; }
      const { error } = await db.from("favorito").insert({ id_pregunta: id });
      if (error && error.code !== "23505") throw new Error(error.message);
    },
    async notes() {
      const r = await must<{ id_nota: number; recurso: string; pagina: number | null; texto: string; fec_creacion: string }[]>(db.from("nota").select("id_nota,recurso,pagina,texto,fec_creacion").order("id_nota", { ascending: false }).limit(500));
      return r.map((x) => ({ id: String(x.id_nota), resource: x.recurso, page: x.pagina, text: x.texto, at: +new Date(x.fec_creacion) }));
    },
    async addNote(n) {
      const r = await must<{ id_nota: number }[]>(db.from("nota").insert({ recurso: n.resource, pagina: n.page, texto: n.text }).select("id_nota"));
      return { ...n, id: String(r[0].id_nota), at: Date.now() };
    },
    async deleteNote(id) { await must(db.from("nota").delete().eq("id_nota", id)); },
    async reading() { return Object.fromEntries((await must<{ recurso: string; pagina: number }[]>(db.from("lectura").select("recurso,pagina"))).map((x) => [x.recurso, x.pagina])); },
    async setReading(recurso, pagina) {
      const done = await must<unknown[]>(db.from("lectura").update({ pagina }).eq("recurso", recurso).select("recurso"));
      if (!done.length) await must(db.from("lectura").insert({ recurso, pagina }));
    },
    async report(q, d) { await must(db.from("reporte_error").insert({ id_pregunta: q, detalle: d })); },
    async wipe() { await must(db.from("perfil").delete().neq("nombre", "")); },
  };
}

export const makeStore = (user: string) => (hasBackend ? amplifyStore() : localStore(user));
