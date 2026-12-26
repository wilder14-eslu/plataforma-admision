"use client";
import { useState } from "react";
import { GUIDE, type GuideId } from "@/lib/guide";
import { readLocal, writeLocal } from "@/lib/store";

const SEEN = "adm.guias";
/** Indicaciones del apartado. Salen abiertas la primera vez; después quedan plegadas en una línea. */
export function Guide({ id, closed }: { id: GuideId; closed?: boolean }) {
  const [open, setOpen] = useState(() => !closed && !readLocal<string[]>(SEEN, []).includes(id)), g = GUIDE[id], named = Array.isArray(g.items[0]);
  const seen = () => { const l = readLocal<string[]>(SEEN, []); if (!l.includes(id)) writeLocal(SEEN, [...l, id]); };
  const items = g.items.map((x, i) => <li key={i}>{typeof x === "string" ? x : <><b>{x[0]}:</b> {x[1]}</>}</li>);
  return <details className="guide" open={open} onToggle={(e) => { setOpen(e.currentTarget.open); if (!e.currentTarget.open) seen(); }}>
    <summary><b>{g.title}</b></summary>
    <div><p>{g.what}</p>{named ? <ul>{items}</ul> : <ol>{items}</ol>}{g.tip && <p>{g.tip}</p>}
      <button type="button" onClick={() => { seen(); setOpen(false); }}>Entendido</button></div>
  </details>;
}
