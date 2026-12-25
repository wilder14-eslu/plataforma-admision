"use client";
import { useState } from "react";
import type { Capture as Cap, Question } from "@/lib/types";
import { LEVELS } from "@/lib/exams";
import { useSession } from "./session";

export function Chips<T extends string | number>({ label, items, isOn, onPick }: { label: string; items: readonly T[]; isOn: (x: T) => boolean; onPick: (x: T) => void }) {
  return <div className="chips" role="group" aria-label={label}>{items.map((x) => <button type="button" key={x} aria-pressed={isOn(x)} onClick={() => onPick(x)}>{x}</button>)}</div>;
}

/** Captura original de la pregunta. Al tocarla se amplía. */
export function Picture({ c, alt, eager }: { c: Cap; alt: string; eager?: boolean }) {
  const [zoom, setZoom] = useState(false), [bad, setBad] = useState(0);
  if (bad > 1) return <p className="not">No se pudo cargar la imagen. <button onClick={() => setBad(0)}>Cargar otra vez</button></p>;
  return (
    <button type="button" className={"cap" + (zoom ? " z" : "")} style={{ maxWidth: c.ancho < 900 ? 620 : 820 }} onClick={() => setZoom(!zoom)} aria-label={(zoom ? "Reducir: " : "Ampliar: ") + alt}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={bad} src={c.src} width={c.ancho} height={c.alto} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" onError={() => setBad(bad + 1)} />
    </button>
  );
}

export function Bar({ name, from = 0, to, text, kind = "" }: { name: React.ReactNode; from?: number; to: number; text: string; kind?: "" | "rg" | "cu" }) {
  const c = (x: number) => Math.min(100, Math.max(0, x * 100));
  return <div className="r"><span>{name}</span><div className={"t " + kind}><i style={{ marginLeft: c(from) + "%", width: c(to) - c(from) + "%" }} /></div><em>{text}</em></div>;
}

const ENTITY: Record<string, string> = { "&lt;": "<", "&gt;": ">", "&amp;": "&" };
/** Muestra negritas, exponentes y subíndices de las soluciones. Cualquier otra etiqueta sale como texto. */
export function Rich({ text }: { text: string }) {
  return <>{text.split("</p><p>").map((p, i) => <p key={i}>{p.split(/(<(b|sup|sub)>.*?<\/\2>)/).filter((x) => x && !/^(b|sup|sub)$/.test(x)).map((x, j) => {
    const m = x.match(/^<(b|sup|sub)>(.*)<\/\1>$/), t = (m ? m[2] : x).replace(/&(lt|gt|amp);/g, (e) => ENTITY[e]);
    if (!m) return t; const Tag = m[1] as "b" | "sup" | "sub"; return <Tag key={j}>{t}</Tag>;
  })}</p>)}</>;
}

export function Solution({ q }: { q: Question }) {
  return (
    <div className="sol">
      <b>{q.type === "BECA18" ? "Clave oficial" : q.claveDudosa ? "Clave dudosa" : "Clave propuesta"}: {q.clave}</b>
      <Rich text={q.solucion} />
      <p className="mut sm">{q.claveDudosa && "No cuenta para el puntaje. "}Solución sin revisar por un docente. {q.curso}: {q.tema}. Dificultad {LEVELS[q.dificultad].toLowerCase()}. Pregunta {q.numero}, {q.examName}.</p>
      <QuestionTools q={q} />
    </div>
  );
}

function QuestionTools({ q }: { q: Question }) {
  const { favorites, setFavorite, store } = useSession(), on = favorites.includes(q.id);
  const [open, setOpen] = useState(false), [text, setText] = useState(""), [msg, setMsg] = useState("");
  return <>
    <div className="row">
      <button type="button" aria-pressed={on} onClick={() => { setMsg(""); setFavorite(q.id, !on).catch(() => setMsg("No se pudo guardar. Revisa tu conexión.")); }}>{on ? "Quitar de favoritas" : "Guardar en favoritas"}</button>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>Avisar de un error</button>
      <span role="status" className="sm">{msg}</span>
    </div>
    {open && <form style={{ marginTop: 10 }} onSubmit={async (e) => {
      e.preventDefault();
      try { await store!.report(q.id, text.trim()); setMsg("Gracias, quedó registrado."); setText(""); setOpen(false); } catch { setMsg("No se pudo enviar. Revisa tu conexión."); }
    }}><label>¿Qué está mal?<textarea value={text} onChange={(e) => setText(e.target.value)} required maxLength={500} rows={3} /></label><button className="go" style={{ marginTop: 8 }}>Enviar</button></form>}
  </>;
}
