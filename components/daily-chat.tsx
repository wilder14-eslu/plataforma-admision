"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Question, Task } from "@/lib/types";
import type { Bank } from "@/lib/bank";
import { LETTERS } from "@/lib/exams";
import { courseText, dailyKey, hintOf, taskQuestions, understand, type DailyRun } from "@/lib/daily";
import { readLocal, writeLocal } from "@/lib/store";
import { useSession } from "./session";
import { Picture, Rich, Solution } from "./ui";

/** Conversación de una práctica: envía el ejercicio, espera la respuesta y recién entonces muestra la resolución. */
export function DailyChat({ task, bank, onClose, pin }: { task: Task; bank: Bank; onClose: () => void; pin: () => void }) {
  const s = useSession(), user = s.user!.id;
  const [R, set] = useState<DailyRun>(() => {
    const old = readLocal<DailyRun | null>(dailyKey(user), null);
    return old?.id === task.id ? old : { id: task.id, ids: taskQuestions(task, bank.list, bank.by, s.history), i: 0, r: [], hints: [], t: Date.now() };
  });
  const [side, setSide] = useState<{ me: string; bot: string }[]>([]), [text, setText] = useState(""), [ended, setEnded] = useState(false), last = useRef<HTMLDivElement>(null), first = useRef(true);
  useEffect(() => { if (!ended) writeLocal(dailyKey(user), R); }, [R, user, ended]);
  // Lleva la vista al último mensaje del bot, salvo al abrir.
  useEffect(() => { if (first.current) { first.current = false; if (!R.r.length) return; } last.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, [R, side, ended]);

  const Q = R.ids.map((n) => bank.by.get(n)!).filter(Boolean), q = Q[R.i], waiting = !ended && R.r.length === R.i, over = R.i === Q.length - 1;
  if (!q) return <p className="not">No hay ejercicios de ese tema. <button onClick={onClose}>Volver</button></p>;
  const say = (me: string, bot: string) => setSide((x) => [...x, { me, bot }]);
  const answer = (a: number | null) => { if (!waiting) return; setSide([]); set((x) => ({ ...x, r: [...x.r, { n: q.id, a, s: Math.min(900, Math.round((Date.now() - x.t) / 1000)) }] })); };
  const hint = () => { if (!waiting) return; if (hintOf(q)) set((x) => (x.hints.includes(x.i) ? x : { ...x, hints: [...x.hints, x.i] })); else say("Una pista", "La resolución de este es muy corta y una pista ya te daría la respuesta. Inténtalo, y si no sale pulsa «No lo logré»."); };
  const next = () => { setSide([]); if (over) return finish(); set((x) => ({ ...x, i: x.i + 1, t: Date.now() })); };
  const finish = () => { pin(); setEnded(true); writeLocal(dailyKey(user), null); void s.finish({ id: task.id, at: Date.now(), type: task.type, mode: "PRACTICA", answers: R.r }); };
  const send = (t: string) => {
    if (!t.trim() || ended) return; setText("");
    const u = understand(t, q.options);
    if (waiting) {
      if (u.kind === "answer") answer(u.a); else if (u.kind === "fail") answer(null); else if (u.kind === "hint") hint();
      else if (u.kind === "solved") say(t, "¡Bien! ¿Qué alternativa te salió? Escribe la letra y lo comprobamos.");
      else say(t, `Primero cerremos este ejercicio: dime la letra que te salió (${[...LETTERS].slice(0, q.options).join(", ")}), pide una pista o escribe «no lo logré».`);
    } else if (u.kind === "next") next(); else say(t, over ? "Este fue el último. Pulsa «Terminar» para ver cómo te fue." : "Cuando termines de leer la resolución, escribe «siguiente».");
  };
  const good = R.r.filter((x) => x.a === bank.by.get(x.n)!.key).length;

  return <section aria-label={`Práctica de ${courseText(task)}`}>
    <div className="chat" role="log" aria-live="polite">
      <div className="msg"><p>Hola, {s.profile!.nombre}. Hoy toca <b>{courseText(task)}</b>: {Q.length} {Q.length === 1 ? "ejercicio" : "ejercicios"} de exámenes reales.</p><p>Resuélvelos en tu cuaderno, sin apuro. Cuando tengas la respuesta, dime la letra.</p></div>
      {Q.slice(0, R.i + 1).map((z, i) => <Turn key={z.id} q={z} n={i + 1} total={Q.length} a={R.r[i]} hint={R.hints.includes(i)} sameText={i > 0 && z.lectura?.src === Q[i - 1].lectura?.src} tail={i === R.i ? last : undefined} next={i < R.i} />)}
      {side.map((m, i) => <Side key={i} {...m} />)}
      {ended && <div className="msg" ref={last}><p><b>Terminaste: {good} de {R.r.length}.</b> {good === R.r.length ? "Todo correcto." : R.r.length - good === 1 ? "El que falló volverá en tu repaso de errores desde mañana." : `Los ${R.r.length - good} que fallaron volverán en tu repaso de errores desde mañana.`}</p><p>Ya quedó en tu progreso.</p>
        <div className="row" style={{ marginTop: 12 }}><button className="go" onClick={onClose}>Listo</button><Link className="btn" href="/progreso" prefetch={false}>Ver mi progreso</Link></div></div>}
    </div>
    {!ended && <div className="reply">
      {waiting ? <><p className="sm ask-l">¿Qué alternativa te salió?</p><div className="row">{[...LETTERS].slice(0, q.options).map((l, o) => <button key={l} className="lt" aria-label={"Me salió la " + l} onClick={() => answer(o)}>{l}</button>)}<button disabled={R.hints.includes(R.i)} onClick={hint}>Una pista</button><button onClick={() => answer(null)}>No lo logré</button></div></>
        : <div className="row"><button className="go" onClick={next}>{over ? "Terminar" : "Siguiente ejercicio"}</button></div>}
      <form className="row" onSubmit={(e) => { e.preventDefault(); send(text); }}><input aria-label="Escribe al bot" placeholder={waiting ? "O escribe: me salió la B" : "O escribe: siguiente"} value={text} maxLength={120} autoComplete="off" onChange={(e) => setText(e.target.value)} /><button>Enviar</button></form>
    </div>}
  </section>;
}

function Turn({ q, n, total, a, hint, sameText, tail, next }: { q: Question; n: number; total: number; a?: DailyRun["r"][number]; hint: boolean; sameText: boolean; tail?: React.Ref<HTMLDivElement>; next: boolean }) {
  const ok = a?.a === q.key;
  return <>
    <div className="msg wide" ref={a || hint ? undefined : tail}><p><b>Ejercicio {n} de {total}</b> <span className="mut sm">{q.tema}. {q.examName}, pregunta {q.numero}.</span></p>
      {q.lectura && !sameText && <Picture c={q.lectura} alt={`Texto de lectura, ${q.examName}`} />}{q.lectura && sameText && <p className="mut sm">Usa el mismo texto del ejercicio anterior.</p>}
      <Picture c={q.captura} alt={`Pregunta ${q.numero}, ${q.examName}: ${q.tema}`} /></div>
    {hint && <><div className="msg me" ref={a ? undefined : tail}>Una pista</div><div className="msg"><Rich text={hintOf(q)!} /><p>Sigue desde ahí.</p></div></>}
    {a && <><div className="msg me">{a.a === null ? "No lo logré" : `Me salió la ${LETTERS[a.a]}`}</div>
      <div className="msg wide" ref={tail}><p>{ok ? <><b className="okt">¡Correcto!</b> Compara tu procedimiento con este:</> : a.a === null ? "No pasa nada, para eso practicamos. Se resuelve así:" : <><b className="not">No es la {LETTERS[a.a]}.</b> Busca en qué paso se separa tu procedimiento:</>}</p><Solution q={q} /></div></>}
    {next && <div className="msg me">Siguiente</div>}
  </>;
}
const Side = ({ me, bot }: { me: string; bot: string }) => <><div className="msg me">{me}</div><div className="msg">{bot}</div></>;
