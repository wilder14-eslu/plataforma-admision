"use client";
import { useEffect, useRef, useState } from "react";
import { POINTS, PROCESSES, SCORES, maxScore } from "@/lib/score-history";

const H = 330, TOP = 26, BOT = 44, LEFT = 54, RIGHT = 128, STEP = 41;
/** Posición de cada proceso. Se deja el hueco de 2020, cuando no hubo ordinario. */
const slot = (id: string) => { const [y, s] = id.split("-"); return (+y - 2016) * 2 + (s === "II" ? 1 : 0); };
const W = LEFT + slot("2026-I") * STEP + RIGHT, X = (id: string) => LEFT + slot(id) * STEP + 8;
const num = (n: number) => n.toLocaleString("es-PE", { maximumFractionDigits: 2 });
const pc = (a: number, b: number) => Math.round((100 * a) / b) + "%";

export function ScoreTimeline({ career, mine }: { career: string; mine: number | null }) {
  const rows = SCORES[career], [i, setI] = useState(PROCESSES.length - 1), [unit, setUnit] = useState<"pts" | "pct">("pts"), box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (box.current) box.current.scrollLeft = box.current.scrollWidth; }, []);
  const top = unit === "pts" ? 400 : 100, val = (v: number, k: number) => (unit === "pts" ? v : (100 * v) / maxScore(PROCESSES[k])), Y = (v: number) => TOP + (H - TOP - BOT) * (1 - v / top);
  const line = (j: 0 | 1) => rows.map((r, k) => `${k && slot(PROCESSES[k].id) - slot(PROCESSES[k - 1].id) === 1 ? "L" : "M"}${X(PROCESSES[k].id)} ${Y(val(r[j], k)).toFixed(1)}`).join("");
  const cap = PROCESSES.reduce((d, p, k) => d + `${k ? "H" : "M"}${X(p.id) - STEP / 2}${k ? "" : " " + Y(val(maxScore(p), 0))}V${Y(val(maxScore(p), k))}`, "") + `H${X("2026-I") + STEP / 2}`;
  const P = PROCESSES[i], [cut, best] = rows[i], max = maxScore(P), last = rows.length - 1, record = rows.reduce((a, r, k) => (r[1] > rows[a][1] ? k : a), 0);
  const move = (e: React.KeyboardEvent) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); setI((k) => Math.min(last, Math.max(0, k + d))); } };
  const near = (e: React.PointerEvent<SVGSVGElement>) => { const r = e.currentTarget.getBoundingClientRect(), x = ((e.clientX - r.left) * W) / r.width; let b = 0; PROCESSES.forEach((p, k) => { if (Math.abs(X(p.id) - x) < Math.abs(X(PROCESSES[b].id) - x)) b = k; }); setI(b); };
  const mineAt = mine === null ? null : unit === "pts" ? mine : (100 * mine) / 320;
  return <>
    <div className="row" style={{ justifyContent: "space-between", margin: "18px 0 6px" }}>
      <div className="tl-key"><span><i className="best" />Puntaje más alto</span><span><i className="cut" />Último ingresante</span><span><i className="cap" />Máximo posible</span></div>
      <div className="chips" role="group" aria-label="Unidad" style={{ margin: 0 }}><button aria-pressed={unit === "pts"} onClick={() => setUnit("pts")}>Puntos</button><button aria-pressed={unit === "pct"} onClick={() => setUnit("pct")}>% del máximo</button></div>
    </div>
    <div className="tl" ref={box}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="slider" tabIndex={0} aria-label={`Línea de tiempo de ${career}. Usa las flechas para cambiar de examen.`} aria-valuemin={0} aria-valuemax={last} aria-valuenow={i} aria-valuetext={`${P.id}: más alto ${num(best)}, último ingresante ${num(cut)}, máximo posible ${max}`} onKeyDown={move} onPointerDown={near} onPointerMove={(e) => { if (e.pointerType === "mouse") near(e); }}>
        {[0, 0.25, 0.5, 0.75, 1].map((f) => <g key={f}><line x1={LEFT - 6} x2={W - RIGHT + 30} y1={Y(top * f)} y2={Y(top * f)} className="grid" /><text x={LEFT - 12} y={Y(top * f) + 5} textAnchor="end">{top * f}{unit === "pct" && "%"}</text></g>)}
        {Array.from({ length: 11 }, (_, y) => 2016 + y).map((y) => <text key={y} x={LEFT + (y - 2016) * 2 * STEP + 8 + (y === 2026 ? 0 : STEP / 2)} y={H - 8} textAnchor="middle" className={y === 2020 ? "" : "yr"}>{y}</text>)}
        {PROCESSES.map((p, k) => <text key={p.id} x={X(p.id)} y={H - 27} textAnchor="middle" className={k === i ? "yr" : ""}>{p.id.split("-")[1]}</text>)}
        <text x={X("2020-I") + STEP / 2} y={Y(top * 0.06)} textAnchor="middle">sin datos</text>
        <line x1={X(P.id)} x2={X(P.id)} y1={TOP - 8} y2={H - BOT} className="cross" />
        <path d={cap} className="capl" /><path d={line(1)} className="bestl" /><path d={line(0)} className="cutl" />
        {rows.map((r, k) => { const x = X(PROCESSES[k].id), y = Y(val(r[0], k)), s = k === i ? 6.5 : 5; return <g key={k}><rect x={x - s} y={y - s} width={2 * s} height={2 * s} transform={`rotate(45 ${x} ${y})`} className="cutm" /><circle cx={x} cy={Y(val(r[1], k))} r={k === i ? 7 : 5} className="bestm" /></g>; })}
        {mineAt !== null && mineAt > 0 && <><line x1={X("2024-II")} x2={X("2026-I") + STEP / 2} y1={Y(mineAt)} y2={Y(mineAt)} className="mine" /></>}
        <text x={X("2026-I") + STEP / 2 + 6} y={Y(val(maxScore(PROCESSES[last]), last)) + 5} className="yr">Máximo{unit === "pts" && " 320"}</text>
        {(() => {
          // Etiquetas del final: se separan si quedarían encimadas.
          const L = [{ t: "Más alto", y: Y(val(rows[last][1], last)) }, { t: "Último", y: Y(val(rows[last][0], last)) }, ...(mineAt !== null && mineAt > 0 ? [{ t: "Tu pronóstico", y: Y(mineAt) }] : [])].sort((a, b) => a.y - b.y);
          for (let k = 1; k < L.length; k++) L[k].y = Math.max(L[k].y, L[k - 1].y + 17);
          return L.map((l) => <text key={l.t} x={X("2026-I") + STEP / 2 + 6} y={l.y + 5} className="yr">{l.t}</text>);
        })()}
      </svg>
    </div>
    <div className="card tl-info" aria-live="polite">
      <div className="row" style={{ justifyContent: "space-between" }}><h3>Ordinario {P.id}</h3><div className="row"><button disabled={!i} onClick={() => setI(i - 1)}>Anterior</button><button disabled={i === last} onClick={() => setI(i + 1)}>Siguiente</button></div></div>
      <div className="nums" style={{ marginTop: 14 }}>
        <div><b>{num(best)}</b>puntaje más alto ({pc(best, max)})</div>
        <div><b>{num(cut)}</b>último ingresante ({pc(cut, max)})</div>
        <div><b>{max}</b>máximo posible</div>
        <div><b>{POINTS}</b>máximo por pregunta</div>
      </div>
      <p className="sm" style={{ margin: 0 }}>{P.questions} preguntas por {POINTS} puntos. Cada error resta 0.5{P.blank ? " y cada pregunta en blanco resta 0.05" : ""}. {P.source === "deducido" && "Número de preguntas deducido: no tenemos el cuadernillo de este examen."}</p>
    </div>
    <p style={{ marginTop: 16 }}>El puntaje más alto de {career} fue <b>{num(rows[record][1])} de {maxScore(PROCESSES[record])}</b>, en {PROCESSES[record].id}. Nadie llegó al máximo.</p>
    <p className="mut sm">Hasta 2023-I el examen tenía 100 preguntas y se calificaba sobre 400; desde 2023-II, 80 preguntas sobre 320. Para comparar años usa % del máximo. Puntajes de ingresantes por la modalidad ordinario. Fuente: panel estadístico de la Dirección de Admisión de UNASAM, actualizado en agosto de 2026; por eso falta 2026-II. En 2020 no hay datos del ordinario.</p>
    <details className="a"><summary><b>Ver la tabla</b></summary><div style={{ overflowX: "auto" }}><table><thead><tr><th>Examen</th><th>Más alto</th><th>Último ingresante</th><th>Máximo posible</th><th>Preguntas</th></tr></thead><tbody>{PROCESSES.map((p, k) => <tr key={p.id}><th scope="row">{p.id}</th><td>{num(rows[k][1])} ({pc(rows[k][1], maxScore(p))})</td><td>{num(rows[k][0])} ({pc(rows[k][0], maxScore(p))})</td><td>{maxScore(p)}</td><td>{p.questions}{p.source === "deducido" && " (deducido)"}</td></tr>).reverse()}</tbody></table></div></details>
  </>;
}
