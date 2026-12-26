import { createHmac, timingSafeEqual } from "node:crypto";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";
import type { Attempt, ExamType, Question, Task } from "@/lib/types";
import { LETTERS } from "@/lib/exams";
import { agenda, courseText, hintOf, taskQuestions, understand, whenText, type DailyRun } from "@/lib/daily";
import { clean } from "@/lib/faq";
import { SITE } from "@/lib/site";
import { byId, listOf } from "./bank";
import { SAY, guard } from "./guard";

/** Al guardar una clave desde la terminal puede colarse un espacio o un salto de línea: aquí se quitan. */
const key = (v?: string) => (v ?? "").trim();
const env = () => ({ token: key(process.env.WA_TOKEN), secret: key(process.env.WA_APP_SECRET), verify: key(process.env.WA_VERIFY_TOKEN), phone: process.env.WA_PHONE_ID ?? SITE.whatsappId, url: process.env.AMPLIFY_BACKEND_URL ?? "" });
export const waOn = () => { const e = env(); return Boolean(e.token && e.secret && e.verify && e.url); };
const same = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };
export const checkVerify = (t: string) => Boolean(env().verify) && same(t, env().verify);
/** Meta firma cada aviso con el secreto de la app. Sin firma válida no se procesa nada. */
export const signed = (raw: string, header: string | null) => Boolean(env().secret && header) && same(header!, "sha256=" + createHmac("sha256", env().secret).update(raw).digest("hex"));

/** Entra como service_role: salta las reglas por fila, así que cada consulta filtra por el alumno. */
let client: ReturnType<typeof createClient> | undefined;
const db = (t: string) => (client ??= createClient(env().url, { awsCredentialsProvider: fromNodeProviderChain() })).from(t);
async function rows<T>(q: PromiseLike<{ data: unknown; error: { message: string; code?: string } | null }>): Promise<T[]> {
  const { data, error } = await q; if (error) throw Object.assign(new Error(error.message), { code: error.code }); return (data ?? []) as T[];
}

type Button = [id: string, title: string];
type Out = { text: string; image?: string; buttons?: Button[] };
async function send(to: string, m: Out) {
  const e = env(), short = m.text.length <= 1000;
  // Los botones admiten 1024 caracteres. Una resolución más larga va como texto, con la instrucción escrita.
  const body = m.buttons && short
    ? { type: "interactive", interactive: { type: "button", ...(m.image ? { header: { type: "image", image: { link: m.image } } } : {}), body: { text: m.text }, action: { buttons: m.buttons.map(([id, title]) => ({ type: "reply", reply: { id, title } })) } } }
    : m.image ? { type: "image", image: { link: m.image, caption: m.text.slice(0, 1000) } }
    : { type: "text", text: { body: (m.text + (m.buttons ? `\n\nEscribe *${m.buttons[0][1].toLowerCase()}*.` : "")).slice(0, 4000), preview_url: false } };
  const r = await fetch(`${process.env.WA_API ?? "https://graph.facebook.com"}/v25.0/${e.phone}/messages`, { method: "POST", headers: { Authorization: `Bearer ${e.token}`, "Content-Type": "application/json" }, body: JSON.stringify({ messaging_product: "whatsapp", recipient_type: "individual", to, ...body }), signal: AbortSignal.timeout(10000) });
  if (!r.ok) { const j = (await r.json().catch(() => ({}))) as { error?: { code?: number } }; throw new Error(`Meta ${r.status} ${j.error?.code ?? ""}`); }
}

const UP: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "+": "⁺", "-": "⁻", "–": "⁻", "−": "⁻", n: "ⁿ", x: "ˣ" };
const LOW: Record<string, string> = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉", "+": "₊", "-": "₋", "–": "₋" };
const map = (s: string, m: Record<string, string>, sign: string) => ([...s].every((c) => m[c]) ? [...s].map((c) => m[c]).join("") : `${sign}(${s})`);
/** Pasa la resolución al formato de WhatsApp: *negrita* y exponentes reales. */
export const plain = (s: string) => s.replace(/<\/p><p>/g, "\n").replace(/\*/g, "×").replace(/<sup>(.*?)<\/sup>/g, (_, x: string) => map(x, UP, "^")).replace(/<sub>(.*?)<\/sub>/g, (_, x: string) => map(x, LOW, "_")).replace(/<b>(.*?)<\/b>/g, "*$1*").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").trim();

type State = { task?: Task; run?: DailyRun; day: string; sent: number };
type Student = { id: string; name: string; to: string; origin: string; state: State };
const MAX_DAY = 60, lima = () => new Date(new Date().toLocaleString("en-US", { timeZone: "America/Lima" })), today = () => lima().toDateString();

const HINT: Button = ["pista", "Una pista"], FAIL: Button = ["no lo logre", "No lo logré"], NEXT: Button = ["siguiente", "Siguiente"], GO: Button = ["empezar", "Empezar"];
const pic = (q: Question, origin: string) => `${origin}/wa/${q.examId}/${String(q.numero).padStart(2, "0")}.png?v=2`;
function exercise(u: Student, intro = ""): Out {
  const { run, task } = u.state as Required<State>, q = byId.get(run.ids[run.i])!;
  return { image: pic(q, u.origin), buttons: [...(hintOf(q) && !run.hints.includes(run.i) ? [HINT] : []), FAIL], text: `${intro}*Ejercicio ${run.i + 1} de ${run.ids.length}*. ${q.tema}.\n${q.examName}, pregunta ${q.numero}.\n\nResuélvelo en tu cuaderno y responde con la letra (${[...LETTERS].slice(0, q.options).join(", ")}).${task.courses.length > 1 ? ` Curso: ${q.curso}.` : ""}` };
}

async function history(id: string): Promise<Attempt[]> {
  const r = await rows<{ id_cliente: string; tipo: ExamType; modo: Attempt["mode"]; preguntas: number[]; marcadas: number[]; segundos: number[]; fec_fin: string }>(db("simulacro").select("id_cliente,tipo,modo,preguntas,marcadas,segundos,fec_fin").eq("id_usuario", id).order("fec_fin", { ascending: false }).limit(200));
  return r.map((x) => ({ id: x.id_cliente, at: +new Date(x.fec_fin), type: x.tipo, mode: x.modo, answers: x.preguntas.map((n, i) => ({ n, a: x.marcadas[i] < 0 ? null : x.marcadas[i], s: x.segundos[i] })) }));
}
async function start(u: Student): Promise<Out> {
  if (u.state.run) return exercise(u, "Sigamos donde te quedaste.\n");
  const [t, h] = await Promise.all([rows<{ id_practica: string; tipo: ExamType; cursos: string[]; tema: string | null; fecha: string; hora: string; cantidad: number }>(db("practica_programada").select("id_practica,tipo,cursos,tema,fecha,hora,cantidad").eq("id_usuario", u.id).order("fecha", { ascending: false }).limit(400)), history(u.id)]);
  const A = agenda(t.map((x) => ({ id: x.id_practica, type: x.tipo, courses: x.cursos, topic: x.tema, date: x.fecha, time: x.hora.slice(0, 5), n: x.cantidad })), h, +lima()), task = A.due[0];
  if (!task) return { text: `${A.next[0] ? `Tu próxima práctica es *${courseText(A.next[0])}*: ${whenText(A.next[0])}. Escríbeme *empezar* a esa hora.` : "No tienes prácticas programadas."}\n\nPara programar otra: ${u.origin}/diario` };
  const ids = taskQuestions(task, listOf(task.type), byId, h);
  if (!ids.length) return { text: `No encontré ejercicios de ${courseText(task)}. Elige otro tema: ${u.origin}/diario` };
  u.state.task = task; u.state.run = { id: task.id, ids, i: 0, r: [], hints: [], t: Date.now() };
  return exercise(u, `Hola, ${u.name}. Hoy toca *${courseText(task)}*: ${ids.length === 1 ? "1 ejercicio" : `${ids.length} ejercicios`} de exámenes reales.\n\n`);
}
async function finish(u: Student): Promise<string> {
  const { run, task } = u.state as Required<State>, ok = run.r.filter((x) => x.a === byId.get(x.n)!.key).length, blank = run.r.filter((x) => x.a === null).length, bad = run.r.length - ok;
  const { error } = await db("simulacro").insert({ id_usuario: u.id, id_cliente: run.id, tipo: task.type, modo: "PRACTICA", buenas: ok, malas: bad - blank, preguntas: run.r.map((x) => x.n), marcadas: run.r.map((x) => x.a ?? -1), segundos: run.r.map((x) => x.s) });
  // 23505: ya la había terminado en la web.
  if (error && error.code !== "23505") throw new Error(error.message);
  delete u.state.run; delete u.state.task;
  return `*Terminaste: ${ok} de ${ok + bad}* en ${courseText(task)}. ${!bad ? "Todo correcto." : bad === 1 ? "El que falló volverá en tu repaso de errores." : `Los ${bad} que fallaron volverán en tu repaso de errores.`} Ya quedó en tu progreso.`;
}

/** Decide qué responder. Cambia el estado del alumno, que se guarda después. */
async function talk(u: Student, text: string): Promise<Out> {
  const q = clean(text).trim(), stop = guard(text), run = u.state.run;
  if (stop === "crisis") return { text: SAY.crisis };
  // "ayuda" en medio de un ejercicio pide una pista, por eso ahí solo abre las indicaciones "menú".
  if (/^(menu|comandos|instrucciones|como funciona)\b/.test(q) || (!run && /^ayuda\b/.test(q))) return { text: `*Cómo funciono*\n\n1. Programas tu práctica en ${u.origin}/diario\n2. A esa hora me escribes *empezar*.\n3. Te envío una pregunta. Resuélvela en tu cuaderno.\n4. Respóndeme solo con la letra, por ejemplo *B*.\n5. Te digo si está bien y te muestro la resolución.\n\n*Puedes escribirme*\n*empezar*: iniciar o seguir tu práctica\n*pista*: una ayuda sin darte la respuesta\n*no lo logré*: ver la resolución\n*siguiente*: pasar al otro ejercicio\n*menú*: ver esto otra vez\n*salir*: desconectarte y borrar tu número\n\nYo no escribo primero. Para que te avise tu celular, agrega tus prácticas al calendario desde la web.` };
  if (/^(empezar|iniciar|comenzar)\b/.test(q)) return start(u);
  if (!run) return stop ? { text: SAY[stop] } : { text: `Hola, ${u.name}. Escribe *empezar* para tu práctica de hoy o *menú* para ver cómo funciono.`, buttons: [GO] };
  const e = byId.get(run.ids[run.i])!, s = understand(text, e.options);
  if (run.r.length > run.i) {
    if (s.kind !== "next") return { text: "Cuando termines de leer la resolución, pide el siguiente.", buttons: [NEXT] };
    run.i++; run.t = Date.now(); return exercise(u);
  }
  if (s.kind === "hint") {
    const h = hintOf(e); if (!h) return { text: "La resolución de este es muy corta y una pista ya te daría la respuesta. Inténtalo.", buttons: [FAIL] };
    if (!run.hints.includes(run.i)) run.hints.push(run.i); return { text: `${plain(h)}\n\nSigue desde ahí y dime la letra.`, buttons: [FAIL] };
  }
  if (s.kind !== "answer" && s.kind !== "fail") return { text: s.kind === "solved" ? "¡Bien! ¿Qué letra te salió?" : `Dime la letra que te salió (${[...LETTERS].slice(0, e.options).join(", ")}).`, buttons: hintOf(e) ? [HINT, FAIL] : [FAIL] };
  const a = s.kind === "answer" ? s.a : null; run.r.push({ n: e.id, a, s: Math.min(900, Math.round((Date.now() - run.t) / 1000)) });
  const head = a === e.key ? `*¡Correcto! Es la ${e.clave}.* Compara tu procedimiento:` : a === null ? `No pasa nada, para eso practicamos. *Es la ${e.clave}* y se resuelve así:` : `*No es la ${LETTERS[a]}, es la ${e.clave}.* Busca en qué paso se separa el tuyo:`;
  const sol = `${head}\n\n${plain(e.solucion)}\n\n_${e.type === "BECA18" ? "Clave oficial" : "Clave propuesta"}. Solución sin revisar por un docente._`;
  // El cierre va en el mismo mensaje: cada respuesta cuenta para las 1000 gratis del mes.
  return run.i === run.ids.length - 1 ? { text: `${sol}\n\n${await finish(u)}` } : { text: sol, buttons: [NEXT] };
}

async function link(from: string, code: string, origin: string): Promise<Out> {
  const bad = { text: `Ese código no sirve o ya venció. Pide otro aquí: ${origin}/whatsapp` };
  const [v] = await rows<{ id_usuario: string; numero: string | null; fec_codigo: string }>(db("vinculo_whatsapp").select("id_usuario,numero,fec_codigo").eq("codigo", code).limit(1));
  if (!v || v.numero || Date.now() - +new Date(v.fec_codigo) > 18e5) return bad;
  await rows(db("vinculo_whatsapp").delete().eq("numero", from).select("id_usuario")); // un celular, una cuenta
  await rows(db("vinculo_whatsapp").update({ numero: from, fec_vinculo: new Date().toISOString() }).eq("id_usuario", v.id_usuario).select("id_usuario"));
  const [p] = await rows<{ nombre: string }>(db("perfil").select("nombre").eq("id_usuario", v.id_usuario).limit(1));
  return { text: `Hola, ${p?.nombre ?? ""}. Soy el bot de ${SITE.name} y ya estás conectado.\n\nA la hora que programaste, abre el enlace de tu calendario o escríbeme *empezar*. Escribe *menú* para ver cómo funciono, o *salir* para desconectarme.`, buttons: [GO] };
}

export type Incoming = { id: string; from: string; type: string; text?: { body?: string }; interactive?: { button_reply?: { id?: string } } };
export async function handle(m: Incoming, origin: string) {
  const { error } = await db("mensaje_whatsapp").insert({ id_mensaje: m.id });
  if (error) { if (error.code === "23505") return; throw new Error(error.message); }
  const text = (m.interactive?.button_reply?.id ?? m.text?.body ?? "").slice(0, 400), code = text.match(/\bvincular\s+([a-f0-9]{10})\b/i)?.[1]?.toUpperCase();
  if (code) { await send(m.from, await link(m.from, code, origin)); return; }
  const [v] = await rows<{ id_usuario: string }>(db("vinculo_whatsapp").select("id_usuario").eq("numero", m.from).limit(1));
  if (!v) { if (/\b(hola|empezar|vincular)\b/i.test(text)) await send(m.from, { text: `Todavía no estás conectado. Entra a ${origin}/whatsapp y pulsa «Conectar WhatsApp».` }); return; }
  if (/^\s*salir\b/i.test(text)) { await rows(db("vinculo_whatsapp").delete().eq("id_usuario", v.id_usuario).select("id_usuario")); await send(m.from, { text: `Listo, te desconecté y borré tu número. Tus prácticas siguen en ${origin}/diario` }); return; }
  const [[p], [s]] = await Promise.all([rows<{ nombre: string }>(db("perfil").select("nombre").eq("id_usuario", v.id_usuario).limit(1)), rows<{ estado: State }>(db("sesion_whatsapp").select("estado").eq("id_usuario", v.id_usuario).limit(1))]);
  const state: State = s?.estado ?? { day: today(), sent: 0 }; if (state.day !== today()) { state.day = today(); state.sent = 0; }
  if (state.sent >= MAX_DAY && !(guard(text) === "crisis")) return; state.sent++;
  const u: Student = { id: v.id_usuario, name: p?.nombre ?? "", to: m.from, origin, state };
  const out: Out = text ? await talk(u, text) : { text: "Solo entiendo texto y botones. Escribe la letra de tu respuesta." };
  if (s) await rows(db("sesion_whatsapp").update({ estado: state, fec_estado: new Date().toISOString() }).eq("id_usuario", u.id).select("id_usuario")); else await rows(db("sesion_whatsapp").insert({ id_usuario: u.id, estado: state }).select("id_usuario"));
  await send(u.to, out);
}
export const myPhone = () => env().phone;
