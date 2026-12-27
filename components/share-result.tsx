"use client";
import { useState } from "react";
import type { Attempt } from "@/lib/types";
import type { By } from "@/lib/stats";
import { EXAMS } from "@/lib/exams";
import { MAX_CHALLENGE, shareText } from "@/lib/challenge";
import { SITE } from "@/lib/site";

/** Tarjeta cuadrada con el resultado. Se dibuja en el equipo del alumno: no se envía a ningún servidor. */
async function card(marks: (boolean | null)[], ok: number, label: string): Promise<Blob | null> {
  await document.fonts.ready;
  const S = 1080, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d"); if (!g) return null;
  const head = getComputedStyle(document.querySelector("h1")!).fontFamily, body = getComputedStyle(document.body).fontFamily;
  const path = (p: number[][]) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
  g.fillStyle = "#0b4555"; g.fillRect(0, 0, S, S);
  g.fillStyle = "#083541"; path([[0, 1080], [0, 930], [260, 790], [380, 860], [690, 560], [860, 760], [940, 700], [1080, 820], [1080, 1080]]);
  g.fillStyle = "#fff"; g.textBaseline = "alphabetic"; g.font = `700 46px ${head}`; g.fillText(SITE.name, 80, 122);
  g.font = `400 36px ${body}`; g.fillStyle = "#cfe0e5"; g.fillText(label, 80, 176);
  g.fillStyle = "#ffc629"; g.font = `700 300px ${head}`; g.fillText(String(ok), 68, 470); const w = g.measureText(String(ok)).width;
  g.fillStyle = "#fff"; g.font = `700 84px ${head}`; g.fillText(`de ${marks.length}`, 68 + w + 34, 470);
  const cols = marks.length > 40 ? 20 : 10, step = 920 / cols, r = Math.min(30, step * 0.38);
  marks.forEach((m, i) => { const x = 80 + r + (i % cols) * step, y = 570 + r + Math.floor(i / cols) * step; g.beginPath(); g.arc(x, y, r, 0, 7); g.lineWidth = 5; g.strokeStyle = m ? "#ffc629" : "#7fa3ae"; if (m) { g.fillStyle = "#ffc629"; g.fill(); } g.stroke(); });
  g.fillStyle = "#fff"; g.font = `700 62px ${head}`; g.fillText("¿Cuántas aciertas tú?", 80, 940);
  g.font = `400 34px ${body}`; g.fillText("Gratis en " + SITE.url.replace("https://", "") + "/probar", 80, 1000);
  return new Promise((f) => c.toBlob(f, "image/png"));
}

export function ShareResult({ h, by, ok }: { h: Attempt; by: By; ok: number }) {
  const [msg, setMsg] = useState(""), text = shareText(h, ok), n = h.answers.length;
  async function image() {
    setMsg("");
    try {
      const b = await card(h.answers.map((x) => (x.a === null ? null : x.a === by.get(x.n)?.key)), ok, EXAMS[h.type].name); if (!b) throw new Error();
      const file = new File([b], "mi-resultado-cumbre.png", { type: "image/png" });
      if (matchMedia("(pointer:coarse)").matches && navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], text });
      const u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); setMsg("Imagen guardada en tus descargas.");
    } catch (e) { if ((e as Error).name !== "AbortError") setMsg("No se pudo crear la imagen en este navegador."); }
  }
  return <div className="share"><div><b>{n <= MAX_CHALLENGE ? "Reta a un amigo" : "Comparte tu resultado"}</b><p className="mut sm">{n <= MAX_CHALLENGE ? "Recibirá estas mismas preguntas y verá si te supera. " : ""}Se comparte solo tu puntaje, sin tu nombre.</p></div>
    <div className="row"><a className="btn go" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">Enviar por WhatsApp</a><button type="button" onClick={() => void image()}>Imagen para estados</button><span role="status" className="sm">{msg}</span></div></div>;
}
