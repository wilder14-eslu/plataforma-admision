"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useBank, useSession } from "@/components/session";
import { newRun, runningKey } from "@/components/exam";
import { Picture, Solution } from "@/components/ui";
import { STARTERS, reply, type Reply } from "@/lib/assistant";
import { writeLocal } from "@/lib/store";
import type { ExamType, Question } from "@/lib/types";

type Msg = { me: string } | { bot: Reply };
export default function Assistant() {
  const s = useSession(), router = useRouter(), U = useBank("UNASAM"), B = useBank("BECA18"), [log, setLog] = useState<Msg[]>([]), [text, setText] = useState(""), end = useRef<HTMLDivElement>(null);
  const type: ExamType = s.profile!.meta === "BECA18" ? "BECA18" : "UNASAM", ready = U.bank && B.bank;
  useEffect(() => { if (log.length) end.current?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, [log]);
  const send = (t: string) => { if (!t.trim() || !ready) return; setLog((l) => [...l, { me: t.trim() }, { bot: reply(t, { profile: s.profile!, history: s.history, banks: { UNASAM: U.bank!, BECA18: B.bank! }, type }) }]); setText(""); };
  const practice = (ids: number[]) => { const t = U.bank!.by.has(ids[0]) ? "UNASAM" : "BECA18"; writeLocal(runningKey(s.user!.id), newRun(t, "PRACTICA", ids)); router.push("/simulador?empezar=1"); };
  return <>
    <h1>Asistente</h1><p className="mut" style={{ marginTop: 8, maxWidth: "62ch" }}>Responde con datos revisados y con tus resultados, sin inteligencia artificial. Tus preguntas no salen de este equipo.</p>
    {(U.error || B.error) && <p className="not">No se pudieron cargar las preguntas. <button onClick={() => { U.retry(); B.retry(); }}>Intentar otra vez</button></p>}
    {!log.length && <div className="chips">{STARTERS.map((x) => <button key={x} disabled={!ready} onClick={() => send(x)}>{x}</button>)}</div>}
    <div className="chat" role="log" aria-live="polite">{log.map((m, i) => "me" in m ? <div key={i} className="msg me">{m.me}</div> : <div key={i} className="msg">
      {m.bot.text.map((t, j) => <p key={j}>{t}</p>)}{m.bot.source && <p className="mut sm">Fuente: {m.bot.source}. Revisado el 25/12/2026.</p>}
      {m.bot.question && <Shown q={m.bot.question} />}
      {m.bot.link && <p style={{ marginTop: 10 }}><Link className="btn" href={m.bot.link.href} prefetch={false}>{m.bot.link.label}</Link></p>}
      {m.bot.practice && <p style={{ marginTop: 10 }}><button className="go" onClick={() => practice(m.bot.practice!.ids)}>{m.bot.practice.label}</button></p>}
      {m.bot.options && m.bot.options.length > 0 && <div className="chips" style={{ marginBottom: 0 }}>{m.bot.options.map((o) => <button key={o} onClick={() => send(o)}>{o}</button>)}</div>}
    </div>)}<div ref={end} /></div>
    <form className="ask" onSubmit={(e) => { e.preventDefault(); send(text); }}><label>Tu pregunta<input value={text} onChange={(e) => setText(e.target.value)} maxLength={200} autoComplete="off" /></label><button className="go" disabled={!ready}>Enviar</button></form>
  </>;
}
function Shown({ q }: { q: Question }) {
  const [open, setOpen] = useState(false);
  return <>{q.lectura && <Picture c={q.lectura} alt={`Texto de lectura, ${q.examName}`} />}<Picture c={q.captura} alt={`Pregunta ${q.numero}, ${q.examName}`} />{open ? <Solution q={q} /> : <button onClick={() => setOpen(true)}>Ver la solución</button>}</>;
}
