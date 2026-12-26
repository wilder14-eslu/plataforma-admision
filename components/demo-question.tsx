"use client";
import { useState } from "react";
/** Una pregunta real para responder antes de crear la cuenta: UNASAM 2025-I, pregunta 22. */
export function DemoQuestion() {
  const [a, set] = useState<number | null>(null), key = 1;
  return <div className="try">
    <div className="cap" style={{ cursor: "default" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/capturas/unasam-2025-i/22.webp?v=2" width={745} height={292} alt="Pregunta 22 del ordinario UNASAM 2025-I: si se corta una tela rectangular de 2,94 m por 8,4 m en cuadrados iguales de área máxima, ¿cuántos cuadrados se obtienen? a) 150 b) 140 c) 130 d) 160" />
    </div>
    <div className="ops">{["A", "B", "C", "D"].map((l, i) => <button key={l} className={"op " + (a === null ? "" : i === key ? "ok" : i === a ? "no" : "")} aria-label={"Alternativa " + l} aria-pressed={a === i} disabled={a !== null} onClick={() => set(i)}>{l}</button>)}</div>
    <div aria-live="polite">{a === null ? <p className="mut">Salió en el ordinario 2025-I. ¿Cuál marcarías?</p> : <><p><b className={a === key ? "okt" : "not"}>{a === key ? "Bien, es la B." : "Es la B."}</b> El lado del cuadrado es el MCD de 294 y 840: 42 cm. Salen 7 por 20, es decir, 140 cuadrados.</p><p>Hay 1002 más como esta, cada una con su solución.</p></>}</div>
  </div>;
}
