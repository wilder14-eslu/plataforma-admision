"use client";
import { Guide } from "@/components/guide";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useBank, useSession } from "@/components/session";
import { newRun, runningKey } from "@/components/exam";
import { TutorPermit } from "@/components/tutor-permit";
import { Picture, Solution } from "@/components/ui";
import { STARTERS, reply, type Reply } from "@/lib/assistant";
import { readLocal, writeLocal } from "@/lib/store";
import { NOTICE, askTutor, tutorKey, type Permit, type TutorReply } from "@/lib/tutor";
import type { ExamType, Question } from "@/lib/types";

type Msg = { me: string } | { bot: Reply; q: string } | { ai: TutorReply; q: string } | { fail: string; q: string };
type Ask = { q: string; question?: number };
export default function Assistant() {
  const s = useSession(), router = useRouter(), U = useBank("UNASAM"), B = useBank("BECA18"), [log, setLog] = useState<Msg[]>([]), [text, setText] = useState(""), end = useRef<HTMLDivElement>(null);
  const [permit, setPermit] = useState<Ask | null>(null), [busy, setBusy] = useState(false);
  const type: ExamType = s.profile!.meta === "BECA18" ? "BECA18" : "UNASAM", ready = U.bank && B.bank, key = tutorKey(s.user!.id);
  useEffect(() => { if (log.length) end.current?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, [log, permit, busy]);

  const accepted = () => { const v = readLocal<{ p: Permit; v: string } | null>(key, null); return v?.v === NOTICE ? v.p : null; };
  const tutor = async (x: Ask, p = accepted()) => {
    if (busy) return; if (!p) return setPermit(x);
    setPermit(null); setBusy(true);
    const prev = log.flatMap((m) => ("ai" in m && m.ai.text && m.ai.kind !== "FUERA" && m.ai.kind !== "APOYO" ? [{ q: m.q, a: m.ai.text }] : [])).slice(-2);
    try { const ai = await askTutor(x.q, prev, p, x.question); setLog((l) => [...l, { ai, q: x.q }]); }
    catch (e) { setLog((l) => [...l, { fail: (e as Error).message, q: x.q }]); }
    finally { setBusy(false); }
  };
  const send = (t: string) => {
    if (!t.trim() || !ready || busy) return; const q = t.trim(), r = reply(q, { profile: s.profile!, history: s.history, banks: { UNASAM: U.bank!, BECA18: B.bank! }, type });
    setText(""); setPermit(null);
    // Primero las respuestas revisadas, que no gastan. La IA entra sola solo si no hay ninguna y ya hay permiso.
    if (r.miss && accepted()) { setLog((l) => [...l, { me: q }]); void tutor({ q }); } else setLog((l) => [...l, { me: q }, { bot: r, q }]);
  };
  const practice = (ids: number[]) => { const t = U.bank!.by.has(ids[0]) ? "UNASAM" : "BECA18"; writeLocal(runningKey(s.user!.id), newRun(t, "PRACTICA", ids)); router.push("/simulador?empezar=1"); };
  return <>
    <h1>Asistente</h1><p className="mut" style={{ marginTop: 8, maxWidth: "62ch" }}>Responde primero con datos revisados y tus resultados. Si necesitas más, el tutor con IA busca en el material de la web y explica temas de admisión. Tienes 15 preguntas al tutor por día.</p>
    <Guide id="asistente" />
    {(U.error || B.error) && <p className="not">No se pudieron cargar las preguntas. <button onClick={() => { U.retry(); B.retry(); }}>Intentar otra vez</button></p>}
    {!log.length && <div className="chips">{STARTERS.map((x) => <button key={x} disabled={!ready} onClick={() => send(x)}>{x}</button>)}</div>}
    <div className="chat" role="log" aria-live="polite">{log.map((m, i) => "me" in m ? <div key={i} className="msg me">{m.me}</div> : "ai" in m ? <Tutor key={i} r={m.ai} /> : "fail" in m ? <div key={i} className="msg"><p>{m.fail}</p></div> : <div key={i} className="msg">
      {m.bot.text.map((t, j) => <p key={j}>{t}</p>)}{m.bot.source && <p className="mut sm">Fuente: {m.bot.source}. Revisado el 25/12/2026.</p>}
      {m.bot.question && <Shown q={m.bot.question} />}
      {m.bot.link && <p style={{ marginTop: 10 }}><Link className="btn" href={m.bot.link.href} prefetch={false}>{m.bot.link.label}</Link></p>}
      {m.bot.practice && <p style={{ marginTop: 10 }}><button className="go" onClick={() => practice(m.bot.practice!.ids)}>{m.bot.practice.label}</button></p>}
      {m.bot.options && m.bot.options.length > 0 && <div className="chips" style={{ marginBottom: 0 }}>{m.bot.options.map((o) => <button key={o} onClick={() => send(o)}>{o}</button>)}</div>}
      {i === log.length - 1 && !busy && !permit && <p style={{ marginTop: 10 }}><button className={m.bot.miss ? "go" : ""} onClick={() => void tutor({ q: m.q, question: m.bot.question?.id })}>{m.bot.question ? "Que el tutor lo explique" : "Preguntar al tutor con IA"}</button></p>}
    </div>)}
      {permit && <TutorPermit onCancel={() => setPermit(null)} onAccept={(p) => { writeLocal(key, { p, v: NOTICE }); void tutor(permit, p); }} />}
      {busy && <div className="msg" role="status">El tutor está buscando en el material...</div>}<div ref={end} className="chat-end" /></div>
    <form className="ask" onSubmit={(e) => { e.preventDefault(); send(text); }}><label>Tu pregunta<input value={text} onChange={(e) => setText(e.target.value)} maxLength={400} autoComplete="off" /></label><button className="go" disabled={!ready || busy}>Enviar</button></form>
  </>;
}
function Tutor({ r }: { r: TutorReply }) {
  return <div className="msg"><p className="sm"><b>Tutor con IA</b></p>{r.text.split(/\n+/).filter(Boolean).map((t, i) => <p key={i}>{t}</p>)}
    {r.kind === "MATERIAL" && <p className="mut sm">Sale de: {r.sources.join("; ")}. Compruébalo antes de decidir algo importante.</p>}
    {r.kind === "GENERAL" && <p className="mut sm">Esto no sale de los materiales de la web. Es una explicación general de la IA y puede tener errores.</p>}</div>;
}
function Shown({ q }: { q: Question }) {
  const [open, setOpen] = useState(false);
  return <>{q.lectura && <Picture c={q.lectura} alt={`Texto de lectura, ${q.examName}`} />}<Picture c={q.captura} alt={`Pregunta ${q.numero}, ${q.examName}`} />{open ? <Solution q={q} /> : <button onClick={() => setOpen(true)}>Ver la solución</button>}</>;
}
