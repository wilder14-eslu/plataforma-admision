"use client";
import { useState } from "react";
import type { Answer, Attempt, Question } from "@/lib/types";
import type { Bank } from "@/lib/bank";
import { EXAMS, LETTERS, LEVELS, clock, pct, pick } from "@/lib/exams";
import { groupBy, score, wilson, type Group } from "@/lib/stats";
import { Bar, Chips, Reading, Solution, Statement } from "./ui";
import { Compare } from "./compare";
import { PageHead } from "./page-head";
import { ShareResult } from "./share-result";

const topicOf = (q: Question) => (q.curso === "Comprensión lectora" ? "Lectura: " + q.tema.toLowerCase() : q.tema);

export function Report({ h, bank, history, onPractice, guest }: { guest?: boolean; h: Attempt; bank: Bank; history: Attempt[]; onPractice: (ids: number[]) => void }) {
  const [open, setOpen] = useState<number | null>(null);
  const [every, setEvery] = useState(h.answers.every((x) => x.a === bank.by.get(x.n)?.key));
  const by = bank.by, X = EXAMS[h.type], all = h.answers.filter((x) => by.get(x.n)), s = score(all, by, h.type), r = s.valid, N = s.n || 1, out = all.length - r.length;
  const C = groupBy(r, by, (q) => q.curso), T = groupBy(r, by, topicOf), D = groupBy(r, by, (q) => LEVELS[q.dificultad]).sort((a, b) => LEVELS.indexOf(a.k) - LEVELS.indexOf(b.k));
  const [lo, hi] = wilson(s.ok, N), W = [...C.filter((x) => x.n >= 3), ...T.filter((x) => x.n >= 2 && !C.some((c) => c.k === x.k))];
  const good = W.filter((x) => x.p >= 0.7).sort((a, b) => b.p - a.p || b.n - a.n), weak = W.filter((x) => x.p < 0.6), bad = (weak.length ? weak : T.filter((x) => x.p < 0.6)).sort((a, b) => a.p - b.p || b.n - a.n);
  const names = new Set(bad.map((x) => x.k)), pool = bank.list.filter((q) => names.has(q.curso) || names.has(topicOf(q))), miss = all.filter((x) => x.a !== by.get(x.n)!.key).map((x) => x.n);
  const fast = r.filter((x) => x.a !== null && x.a !== by.get(x.n)!.key && x.s < 30).length, slow = r.filter((x) => x.s > X.seconds * 1.5).length;
  const best = C[0], worst = C[C.length - 1], title = C.length > 1 && best.p > worst.p ? `Vas mejor en ${best.k}; refuerza ${worst.k}` : s.ok / N >= 0.7 ? "Buen resultado" : "Hay temas por reforzar";
  const est = h.mode === "SIMULACRO" && s.n >= 20 && C.length >= (h.type === "UNASAM" ? 8 : 5) ? Math.max(0, (s.points / s.max) * X.total * X.ok) : null;
  const list = (a: Group[], empty: string) => (a.length ? <ul>{a.slice(0, 6).map((x) => <li key={x.k}><b>{x.k}</b>: {x.ok} de {x.n}{x.n < 4 && <span className="mut"> (pocas preguntas)</span>}</li>)}</ul> : <p style={{ marginTop: 10 }}>{empty}</p>);
  const bars = (a: Group[]) => a.map((x) => <Bar key={x.k} name={x.k} to={x.p} text={`${x.ok} de ${x.n}, ${pct(x.p)}`} />);
  return <>
    <PageHead at="/progreso" title={title} lead={s.ok / N >= 0.7 ? "Buen ritmo: sigue así." : "Cada error te muestra qué repasar."} share={s.ok / N} />
    <div className="kp">
      <div><b>{pct(s.ok / N)}</b>{s.ok} aciertos de {s.n}<br /><span className="sm mut">Rango probable de tu nivel: {pct(lo)} a {pct(hi)}</span></div>
      <div><b>{s.points}/{s.max}</b>puntos: +{X.ok} por acierto{X.no > 0 && `, -${X.no} por error`}</div>
      <div><b>{s.bad}</b>errores y {s.blank} en blanco</div>
      <div><b>{clock(r.reduce((a, x) => a + x.s, 0) / N)}</b>por pregunta; meta {clock(X.seconds)}</div>
    </div>
    {out > 0 && <p className="mut sm">{out === 1 ? "1 pregunta con clave dudosa no cuenta" : `${out} preguntas con clave dudosa no cuentan`} en este puntaje.</p>}
    <div className="grid2"><div className="card"><h3>Te va bien</h3>{list(good, "Todavía ningún tema llega a 70% con dos o más preguntas.")}</div><div className="card"><h3>Debes reforzar</h3>{list(bad, "Ningún tema quedó por debajo de 60%.")}</div></div>
    <div className="row" style={{ marginTop: 18 }}><button className="go" disabled={!pool.length} onClick={() => onPractice(pick(pool, Math.min(20, pool.length)))}>Practicar lo que debo reforzar</button><button disabled={!miss.length} onClick={() => onPractice(miss)}>Repetir mis errores ({miss.length})</button></div>
    <ShareResult h={h} by={by} ok={s.ok} />
    {!guest && <Compare type={h.type} bank={bank} history={history} est={est} />}
    <h3 className="h">Aciertos por curso</h3>{bars(C)}
    <details className="a"><summary><b>Aciertos por tema ({T.length})</b></summary>{bars(T)}</details><details className="a"><summary><b>Aciertos por dificultad</b></summary>{bars(D)}</details>
    <h3 className="h">Uso del tiempo</h3>
    <p>{fast ? `${fast === 1 ? "1 error fue" : `${fast} errores fueron`} en menos de 30 segundos: lee la pregunta completa antes de marcar. ` : "No hubo errores por responder demasiado rápido. "}{slow ? `${slow === 1 ? "1 pregunta pasó" : `${slow} preguntas pasaron`} de ${clock(X.seconds * 1.5)}: en el examen, márcala y sigue.` : `Ninguna pregunta pasó de ${clock(X.seconds * 1.5)} minutos.`}</p>
    <h3 className="h">Solucionario</h3>
    <Chips label="Qué soluciones ver" items={[`Mis errores (${miss.length})`, `Todas (${all.length})`]} isOn={(x) => x.startsWith("Todas") === every} onPick={(x) => setEvery(x.startsWith("Todas"))} />
    <p className="mut sm">Toca un número para ver esa pregunta. Verde: bien. Rojo: mal. Sin color: en blanco.</p>
    <div className="map res">{all.map((x, i) => { const ok = x.a === by.get(x.n)!.key; return <button key={x.n} className={ok ? "ok" : x.a === null ? "" : "no"} aria-label={`Pregunta ${i + 1}, ${ok ? "bien" : x.a === null ? "en blanco" : "mal"}`} onClick={() => { if (ok) setEvery(true); setOpen(x.n); setTimeout(() => { const d = document.getElementById("p" + x.n) as HTMLDetailsElement | null; if (!d) return; d.open = true; d.scrollIntoView({ block: "start" }); d.querySelector("summary")?.focus({ preventScroll: true }); }, 60); }}>{i + 1}</button>; })}</div>
    {all.map((x, i) => (every || x.a !== by.get(x.n)!.key || x.n === open) && <Solved key={x.n} x={x} i={i} q={by.get(x.n)!} />)}
  </>;
}

function Solved({ x, i, q }: { x: Answer; i: number; q: Question }) {
  const [open, setOpen] = useState(false), ok = x.a === q.key;
  return <details className="a" id={"p" + x.n} onToggle={(e) => setOpen(e.currentTarget.open)}><summary><span className={ok ? "okt" : "not"}>{ok ? "Bien" : x.a === null ? "En blanco" : "Mal"}</span><span>{i + 1}. {q.tema}</span></summary>
    {open && <>{q.lectura && <Reading q={q} />}<Statement q={q} options /><p>{x.a === null ? "No respondiste" : `Marcaste ${LETTERS[x.a]}`}.</p><Solution q={q} /></>}
  </details>;
}
