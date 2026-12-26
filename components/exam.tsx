"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Attempt, ExamType, Mode } from "@/lib/types";
import type { Bank } from "@/lib/bank";
import { EXAMS, LETTERS, clock } from "@/lib/exams";
import { readLocal, writeLocal } from "@/lib/store";
import { Html, Reading, Solution, Statement } from "./ui";
import { useSession } from "./session";

/** Examen en curso. Se guarda en el navegador para no perderlo si se cierra la página. */
export type Running = {
  id: string; type: ExamType; mode: Mode; ids: number[]; i: number; left: number;
  a: Record<number, number>; flag: number[]; sec: Record<number, number>; seen: number[]; plan?: string;
};
export const runningKey = (user: string) => `adm.${user}.enCurso`;
export const loadRunning = (user: string) => readLocal<Running | null>(runningKey(user), null);
export const newRun = (type: ExamType, mode: Mode, ids: number[], plan?: string): Running =>
  ({ id: crypto.randomUUID(), type, mode, ids, i: 0, left: ids.length * EXAMS[type].seconds, a: {}, flag: [], sec: {}, seen: [], plan });

/** Quita de un examen a medias las preguntas que ya no están en el banco. */
const known = (r: Running, bank: Bank): Running => {
  const ids = r.ids.filter((n) => bank.by.has(n)); if (ids.length === r.ids.length) return r;
  return { ...r, ids, i: Math.max(0, Math.min(r.i, ids.length - 1)), a: Object.fromEntries(Object.entries(r.a).filter(([n]) => bank.by.has(+n))), flag: r.flag.filter((n) => bank.by.has(n)), seen: r.seen.filter((n) => bank.by.has(n)) };
};

export function Exam({ start, bank, user, onEnd }: { start: Running; bank: Bank; user: string; onEnd: (a: Attempt, plan?: string) => void }) {
  const [S, set] = useState(() => known(start, bank)), [ask, setAsk] = useState(false), [showText, setShowText] = useState(true);
  const { setFocus } = useSession();
  const ref = useRef(S), ended = useRef(false), top = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current = S; });

  useEffect(() => { setFocus(true); return () => setFocus(false); }, [setFocus]);

  const finish = useCallback(() => {
    if (ended.current) return; ended.current = true;
    const s = ref.current; writeLocal(runningKey(user), null);
    onEnd({ id: s.id, at: Date.now(), type: s.type, mode: s.mode, answers: s.ids.map((n) => ({ n, a: s.a[n] ?? null, s: Math.round(s.sec[n] ?? 0) })) }, s.plan);
  }, [onEnd, user]);

  // El tiempo se mide con el reloj, así sigue bien aunque el celular bloquee la pantalla.
  useEffect(() => {
    let last = Date.now();
    const t = setInterval(() => {
      const now = Date.now(), d = (now - last) / 1000; last = now;
      const s = ref.current, id = s.ids[s.i];
      const next = { ...s, left: s.left - d, sec: s.seen.includes(id) ? s.sec : { ...s.sec, [id]: (s.sec[id] ?? 0) + d } };
      ref.current = next; set(next); writeLocal(runningKey(user), next);
      if (s.mode === "SIMULACRO" && next.left <= 0) finish();
    }, 1000);
    return () => clearInterval(t);
  }, [finish, user]);

  const id = S.ids[S.i], q = bank.by.get(id)!, X = EXAMS[S.type], seen = S.seen.includes(id), nextQ = bank.by.get(S.ids[S.i + 1]);
  const blank = S.ids.filter((n) => !(n in S.a)).length, last = S.i === S.ids.length - 1;
  const move = (i: number) => { set((s) => ({ ...s, i })); setAsk(false); top.current?.scrollIntoView({ block: "start" }); };
  const mark = (o: number) => set((s) => {
    if (s.mode === "PRACTICA") return { ...s, a: { ...s.a, [id]: o }, seen: [...s.seen, id] };
    const a = { ...s.a }; if (a[id] === o) delete a[id]; else a[id] = o; return { ...s, a };
  });
  // Teclado: A a E o 1 a 5 para marcar, flechas para moverse.
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => { keys.current = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest("input,textarea,select")) return;
    const k = e.key.toUpperCase(), o = "ABCDE".includes(k) ? "ABCDE".indexOf(k) : "12345".indexOf(k);
    if (k.length === 1 && o >= 0 && o < q.options && !seen) mark(o); else if (e.key === "ArrowRight" && !last) move(S.i + 1); else if (e.key === "ArrowLeft" && S.i) move(S.i - 1);
  }; });
  useEffect(() => { const f = (e: KeyboardEvent) => keys.current(e); addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, []);
  const answered = S.ids.length - blank;
  return (
    <div ref={top} className="exam">
      <div className="bar"><span>Pregunta {S.i + 1} de {S.ids.length}</span>{S.mode === "SIMULACRO" && <b role="timer" className={S.left < 300 ? "not" : ""}>{clock(S.left)}</b>}<button onClick={() => setAsk(true)}>Terminar</button><progress max={S.ids.length} value={answered} aria-label={`${answered} de ${S.ids.length} respondidas`} /></div>
      {ask && <div className="pen" role="alert" style={{ marginTop: 14 }}><p>{blank ? `Te faltan ${blank} sin responder. ${X.no ? "El error resta 0.5: marca si puedes descartar alguna opción." : "El error no resta: conviene marcar todas."} ¿Terminar?` : "¿Terminar y ver tu reporte?"}</p><button autoFocus onClick={finish}>Sí, terminar</button><button onClick={() => setAsk(false)}>Seguir</button></div>}
      <details><summary>Ver todas las preguntas ({answered} respondidas{S.flag.length > 0 && `, ${S.flag.length} por revisar`})</summary><div className="map">{S.ids.map((n, i) => { const f = S.flag.includes(n); return <button key={n} aria-label={`Pregunta ${i + 1}${n in S.a ? ", respondida" : ""}${f ? ", marcada" : ""}`} aria-current={i === S.i || undefined} className={(i === S.i ? "cur " : "") + (f ? "f " : "") + (S.seen.includes(n) ? (S.a[n] === bank.by.get(n)!.key ? "ok" : "no") : n in S.a ? "on" : "")} onClick={() => move(i)}>{i + 1}</button>; })}</div></details>
      {q.lectura && <details open={showText} onToggle={(e) => setShowText(e.currentTarget.open)}><summary><b>Texto o gráfico de esta pregunta</b></summary><Reading q={q} eager /></details>}
      <Statement key={id} q={q} eager />
      {nextQ && !nextQ.texto && nextQ.captura && <link rel="prefetch" as="image" href={nextQ.captura.src} />}
      <div className={q.texto ? "ops txt" : "ops"} style={{ "--k": q.options } as React.CSSProperties}>{[...LETTERS].slice(0, q.options).map((l, o) => <button key={l} className={"op " + (seen ? (o === q.key ? "ok" : o === S.a[id] ? "no" : "") : "")} aria-label={q.texto ? undefined : "Alternativa " + l} aria-pressed={S.a[id] === o} disabled={seen} onClick={() => mark(o)}>{q.texto ? <><b>{l}</b><Html as="span" html={q.texto.o[o]} /></> : l}</button>)}</div>
      {seen && <Solution q={q} />}
      <div className="acts"><button disabled={!S.i} onClick={() => move(S.i - 1)}>Anterior</button><button className="go" onClick={() => (last ? setAsk(true) : move(S.i + 1))}>{last ? "Terminar" : "Siguiente"}</button><button aria-pressed={S.flag.includes(id)} onClick={() => set((s) => ({ ...s, flag: s.flag.includes(id) ? s.flag.filter((x) => x !== id) : [...s.flag, id] }))}>{S.flag.includes(id) ? "No revisar" : "Revisar luego"}</button></div>
    </div>
  );
}
