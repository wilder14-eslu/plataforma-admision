"use client";
import { PageHead } from "@/components/page-head";
import { Guide } from "@/components/guide";
import { useEffect, useRef, useState } from "react";
import type { Note } from "@/lib/types";
import { BOOKS, type Book } from "@/lib/library";
import { useSession } from "@/components/session";
import { EXAM_LIST } from "@/lib/bank";
import { readLocal, writeLocal } from "@/lib/store";
import { canOffline, isSaved, saveExam } from "@/lib/offline";

export default function Library() {
  const { store, user } = useSession(), key = `adm.${user!.id}.lectura`, [notes, setNotes] = useState<Note[] | null>(null), [pages, setPages] = useState<Record<string, number>>({}), [error, setError] = useState(""), asked = useRef(false);
  useEffect(() => { setPages(readLocal(key, {})); }, [key]);
  const keep = (p: Record<string, number>) => { setPages(p); writeLocal(key, p); };
  // Las notas se piden al abrirlas por primera vez: visitar la biblioteca no usa la base.
  const load = () => {
    if (asked.current) return; asked.current = true; setError("");
    Promise.all([store!.notes(), store!.reading()]).then(([n, r]) => { setNotes(n); keep(r); }, () => { asked.current = false; setError("No se pudieron cargar tus notas. Revisa tu conexión y vuelve a abrirlas."); });
  };
  return <>
    <PageHead at="/biblioteca" title="Biblioteca" lead="Entiende cómo se resuelve cada pregunta, con un solucionario por examen." fact={{ n: BOOKS.length, text: "solucionarios para leer o descargar" }}><Guide id="biblioteca" /></PageHead>
    {error && <p className="not" role="alert">{error}</p>}
    <Offline />
    <h2 className="h">Solucionarios</h2>
    {BOOKS.map((b) => <Item key={b.id} b={b} page={pages[b.id]} ready={notes !== null} onOpen={load} notes={(notes ?? []).filter((n) => n.resource === b.id)}
      onPage={async (p) => { await store!.setReading(b.id, p); keep({ ...pages, [b.id]: p }); }}
      onAdd={async (text, page) => { const n = await store!.addNote({ resource: b.id, page, text }); setNotes((x) => [n, ...(x ?? [])]); }}
      onDelete={async (id) => { await store!.deleteNote(id); setNotes((x) => (x ?? []).filter((n) => n.id !== id)); }} />)}
  </>;
}

function Offline() {
  const [ok, setOk] = useState<boolean | null>(null), [saved, setSaved] = useState<string[]>([]), [busy, setBusy] = useState(""), [msg, setMsg] = useState("");
  useEffect(() => { setOk(canOffline()); setSaved(EXAM_LIST.filter((e) => isSaved(e.id)).map((e) => e.id)); }, []);
  if (!ok) return null;
  return <div data-tour="sininternet"><h2 className="h">Practicar sin internet</h2><p className="mut">Guarda un examen con wifi y ábrelo después sin datos. Tus resultados se envían cuando vuelva la conexión.</p>
    <div className="chips">{EXAM_LIST.map((e) => <button key={e.id} disabled={!!busy || saved.includes(e.id)} onClick={async () => {
      setBusy(e.id); setMsg("");
      try { await saveExam(e, (d, t) => setMsg(`Guardando ${e.nombre}: ${d} de ${t}`)); setSaved((x) => [...x, e.id]); setMsg(`${e.nombre} guardado en este equipo.`); } catch { setMsg("Se interrumpió la descarga. Vuelve a tocar el examen para continuar."); }
      setBusy("");
    }}>{e.nombre} {saved.includes(e.id) ? "(guardado)" : `(${(e.pesoCapturasKB / 1000).toFixed(1)} MB)`}</button>)}</div><p role="status" className="sm">{msg}</p></div>;
}

function Item({ b, page, notes, ready, onOpen, onPage, onAdd, onDelete }: { b: Book; page?: number; notes: Note[]; ready: boolean; onOpen: () => void; onPage: (p: number) => Promise<void>; onAdd: (t: string, p: number | null) => Promise<void>; onDelete: (id: string) => Promise<void> }) {
  const [text, setText] = useState(""), [at, setAt] = useState(""), [msg, setMsg] = useState(""), url = `/pdf/${b.id}.pdf`;
  const run = (f: Promise<void>, ok: string) => f.then(() => setMsg(ok), () => setMsg("No se pudo guardar. Revisa tu conexión."));
  return <section className="item">
    <div className="row" data-tour="solucionario"><div style={{ flex: "1 1 260px" }}><h3>{b.title}</h3><span className="mut sm">{b.detail}. {b.pages} páginas.</span></div>
      <a className="btn go" href={page ? `${url}#page=${page}` : url} target="_blank" rel="noopener">{page ? `Seguir en la página ${page}` : "Abrir"}</a><a className="btn" href={url} download>Descargar</a></div>
    <details data-tour="notas" onToggle={(e) => { if (e.currentTarget.open) onOpen(); }}><summary>Mis notas{ready && ` (${notes.length})`}</summary>{!ready ? <p role="status">Cargando tus notas...</p> : <>
      <form className="grid2" style={{ marginBottom: 12 }} onSubmit={(e) => { e.preventDefault(); void run(onAdd(text.trim(), at ? +at : null).then(() => setText("")), "Nota guardada."); }}>
        <label>Página<input type="number" min={1} max={b.pages} value={at} onChange={(e) => setAt(e.target.value)} /></label>
        <div style={{ alignSelf: "end" }}><button type="button" disabled={!(+at >= 1 && +at <= b.pages)} onClick={() => void run(onPage(+at), "Página guardada.")}>Me quedé en esta página</button></div>
        <label style={{ gridColumn: "1/-1" }}>Nota<textarea rows={2} maxLength={2000} required value={text} onChange={(e) => setText(e.target.value)} /></label>
        <div className="row"><button className="go">Guardar nota</button><span role="status" className="sm">{msg}</span></div>
      </form>
      {notes.map((n) => <div className="nt" key={n.id}><p>{n.text}</p><span className="mut sm">{n.page ? `Página ${n.page}. ` : ""}{new Date(n.at).toLocaleDateString("es-PE")}</span> <button className="link sm" onClick={() => void run(onDelete(n.id), "Nota borrada.")}>Borrar</button></div>)}</>}
    </details>
  </section>;
}
