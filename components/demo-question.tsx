"use client";
import { useState } from "react";
/** Una pregunta real para responder antes de crear la cuenta: UNASAM 2025-I, pregunta 22. */
export function DemoQuestion() {
  const [a, set] = useState<number | null>(null), key = 1;
  return <div className="try">
    <p className="qt">Si se corta una tela rectangular de 2,94 m por 8,4 m en cuadrados pequeños de igual tamaño y área máxima, ¿cuántos cuadrados se obtiene?</p>
    <div className="ops txt">{["150", "140", "130", "160"].map((o, i) => <button key={o} className={"op " + (a === null ? "" : i === key ? "ok" : i === a ? "no" : "")} aria-pressed={a === i} disabled={a !== null} onClick={() => set(i)}><b>{"ABCD"[i]}</b><span>{o}</span></button>)}</div>
    <div aria-live="polite">{a === null ? <p className="mut">Salió en el ordinario 2025-I. ¿Cuál marcarías?</p> : <><p><b className={a === key ? "okt" : "not"}>{a === key ? "Bien, es la B." : "Es la B."}</b> El lado del cuadrado es el MCD de 294 y 840: 42 cm. Salen 7 por 20, es decir, 140 cuadrados.</p><p>Hay 1002 más como esta, cada una con su solución.</p></>}</div>
  </div>;
}
