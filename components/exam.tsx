"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Attempt, ExamType, Mode } from "@/lib/types";
import type { Bank } from "@/lib/bank";
import { EXAMS, LETTERS, clock } from "@/lib/exams";
import { readLocal, writeLocal } from "@/lib/store";
import { hintOf } from "@/lib/daily";
import { Html, Reading, Rich, Solution, Statement } from "./ui";
import { useSession } from "./session";

/** Examen en curso. Se guarda en el navegador para no perderlo si se cierra la página. */
export type Running = {
  id: string; type: ExamType; mode: Mode; ids: number[]; i: number; left: number;
  a: Record<number, number>; flag: number[]; sec: Record<number, number>; seen: number[]; plan?: string;
  /** Alternativas tachadas de cada pregunta y preguntas donde se pidió la pista. */
  out?: Record<number, number[]>; hint?: number[];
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
  const crossed = S.out?.[id] ?? [], hint = S.mode === "PRACTICA" ? hintOf(q) : null, hinted = S.hint?.includes(id);
  const cross = (o: number) => set((s) => { const l = s.out?.[id] ?? [], a = { ...s.a }; if (!l.includes(o) && a[id] === o) delete a[id]; return { ...s, a, out: { ...s.out, [id]: l.includes(o) ? l.filter((x) => x !== o) : [...l, o] } }; });
  // Aciertos seguidos en la práctica, contando hasta la pregunta actual.
  let run = 0; if (seen) for (let j = S.i; j >= 0 && S.seen.includes(S.ids[j]) && S.a[S.ids[j]] === bank.by.get(S.ids[j])!.key; j--) run++;
  const mark = (o: number) => { if (S.mode === "PRACTICA") navigator.vibrate?.(o === q.key ? 20 : [30, 50, 30]); set((s) => {
    if (s.out?.[id]?.includes(o)) s = { ...s, out: { ...s.out, [id]: s.out[id].filter((x) => x !== o) } };
    if (s.mode === "PRACTICA") return { ...s, a: { ...s.a, [id]: o }, seen: [...s.seen, id] };
    const a = { ...s.a }; if (a[id] === o) delete a[id]; else a[id] = o; return { ...s, a };
  }); };
  // Deslizar el dedo pasa de pregunta. No actúa sobre tablas o fórmulas que se mueven de lado.
  const touch = useRef<{ x: number; y: number } | null>(null);
  const slides = (t: HTMLElement | null): boolean => !!t && t !== top.current && ((t.scrollWidth > t.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(t).overflowX)) || slides(t.parentElement));
  const swipe = (x: number, y: number) => { const s = touch.current; touch.current = null; if (!s || (visualViewport?.scale ?? 1) > 1.05) return; const dx = x - s.x; if (Math.abs(dx) < 70 || Math.abs(dx) < 2 * Math.abs(y - s.y)) return; if (dx < 0 && !last) move(S.i + 1); else if (dx > 0 && S.i) move(S.i - 1); };
  // Teclado: A a E o 1 a 5 para marcar, Mayúscula y la letra para tachar, flechas para moverse.
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => { keys.current = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest("input,textarea,select")) return;
    const k = e.key.toUpperCase(), o = "ABCDE".includes(k) ? "ABCDE".indexOf(k) : "12345".indexOf(k);
    if (k.length === 1 && o >= 0 && o < q.options && !seen) (e.shiftKey && q.texto ? cross : mark)(o); else if (e.key === "ArrowRight" && !last) move(S.i + 1); else if (e.key === "ArrowLeft" && S.i) move(S.i - 1);
  }; });
  useEffect(() => { const f = (e: KeyboardEvent) => keys.current(e); addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, []);
  const answered = S.ids.length - blank;
  return (
    <div ref={top} className="exam" onTouchStart={(e) => { const t = e.touches[0]; touch.current = e.touches.length === 1 && !slides(e.target as HTMLElement) ? { x: t.clientX, y: t.clientY } : null; }} onTouchEnd={(e) => { const t = e.changedTouches[0]; swipe(t.clientX, t.clientY); }}>
      <div className="bar"><span>Pregunta {S.i + 1} de {S.ids.length}</span>{S.mode === "SIMULACRO" && <b role="timer" className={S.left < 300 ? "not" : ""}>{clock(S.left)}</b>}<button onClick={() => setAsk(true)}>Terminar</button><progress max={S.ids.length} value={answered} aria-label={`${answered} de ${S.ids.length} respondidas`} /></div>
      {ask && <div className="pen" role="alert" style={{ marginTop: 14 }}><p>{blank ? `${blank === 1 ? "Te falta 1" : `Te faltan ${blank}`} sin responder. ${X.no ? "El error resta 0.5: marca si puedes descartar alguna opción." : "El error no resta: conviene marcar todas."} ¿Terminar?` : "¿Terminar y ver tu reporte?"}</p><button autoFocus onClick={finish}>Sí, terminar</button>{blank > 0 && <button onClick={() => move(S.ids.findIndex((n) => !(n in S.a)))}>Ir a la que falta</button>}<button onClick={() => setAsk(false)}>Seguir</button></div>}
      <details><summary>Ver todas las preguntas ({answered} respondidas{S.flag.length > 0 && `, ${S.flag.length} por revisar`})</summary><div className="map">{S.ids.map((n, i) => { const f = S.flag.includes(n); return <button key={n} aria-label={`Pregunta ${i + 1}${n in S.a ? ", respondida" : ""}${f ? ", marcada" : ""}`} aria-current={i === S.i || undefined} className={(i === S.i ? "cur " : "") + (f ? "f " : "") + (S.seen.includes(n) ? (S.a[n] === bank.by.get(n)!.key ? "ok" : "no") : n in S.a ? "on" : "")} onClick={() => move(i)}>{i + 1}</button>; })}</div></details>
      {q.lectura && <details open={showText} onToggle={(e) => setShowText(e.currentTarget.open)}><summary><b>Texto o gráfico de esta pregunta</b></summary><Reading q={q} eager /></details>}
      <div key={id} className="in"><Statement q={q} eager /></div>
      {nextQ && !nextQ.texto && nextQ.captura && <link rel="prefetch" as="image" href={nextQ.captura.src} />}
      <div className={q.texto ? "ops txt" : "ops"} style={{ "--k": q.options } as React.CSSProperties}>{[...LETTERS].slice(0, q.options).map((l, o) => { const x = crossed.includes(o) && !seen, b = <button key={l} className={(x ? "x " : "") + "op " + (seen ? (o === q.key ? "ok" : o === S.a[id] ? "no" : "") : "")} aria-label={q.texto ? undefined : "Alternativa " + l} aria-pressed={S.a[id] === o} disabled={seen} onClick={() => mark(o)}>{q.texto ? <><b>{l}</b><Html as="span" html={q.texto.o[o]} /></> : l}</button>; return !q.texto || seen ? b : <div className="opw" key={l}>{b}<button type="button" className="tach" aria-pressed={x} aria-label={(x ? "Recuperar" : "Descartar") + " alternativa " + l} title={x ? "Recuperar" : "Descartar"} onClick={() => cross(o)}><i /></button></div>; })}</div>
      {hint && !seen && (hinted ? <div className="sol in"><b>Pista</b><Rich text={hint} /></div> : <button onClick={() => set((s) => ({ ...s, hint: [...(s.hint ?? []), id] }))}>Dame una pista</button>)}
      <p role="status" className={"fb " + (seen ? (run ? "okt in" : "not in") : "")}>{seen && (run ? (run > 2 ? `¡Correcto! Llevas ${run} seguidas.` : "¡Correcto!") : `Era la ${q.clave}. Mira en qué paso te desviaste.`)}</p>
      {seen && <Solution q={q} />}
      <div className="acts"><button disabled={!S.i} onClick={() => move(S.i - 1)}>Anterior</button><button className="go" onClick={() => (last ? setAsk(true) : move(S.i + 1))}>{last ? "Terminar" : "Siguiente"}</button><button aria-pressed={S.flag.includes(id)} onClick={() => set((s) => ({ ...s, flag: s.flag.includes(id) ? s.flag.filter((x) => x !== id) : [...s.flag, id] }))}>{S.flag.includes(id) ? "No revisar" : "Revisar luego"}</button></div>
    </div>
  );
}
