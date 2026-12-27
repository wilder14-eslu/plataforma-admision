"use client";
import { PageHead } from "@/components/page-head";
import { useEffect, useState } from "react";
import { BECAS, STATE, becaCalendar, becaGoogle, nextDate, stateOf, type Beca, type Me, type State } from "@/lib/becas";
import { Guide } from "./guide";

const ORDER: State[] = ["abierta", "pronto", "revisar", "espera", "cerrada"];
const day = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" });
const GRADES: [Me["grade"], string][] = [["1", "1.° de secundaria"], ["2", "2.° de secundaria"], ["3", "3.° de secundaria"], ["4", "4.° de secundaria"], ["5", "5.° de secundaria"], ["2026", "Terminé en 2026"], ["2025", "Terminé en 2025"], ["2024", "Terminé en 2024"], ["2023", "Terminé en 2023"], ["antes", "Terminé antes de 2023"]];
const ASK: [keyof Pick<Me, "top" | "poor" | "teacher">, string][] = [["top", "¿Estás o estuviste en el tercio superior de tu promoción?"], ["poor", "¿Tu hogar tiene clasificación de pobreza o pobreza extrema (SISFOH)?"], ["teacher", "¿Tu mamá o tu papá es docente nombrado de un colegio público?"]];

export function Despega() {
  // La fecha se lee en el navegador: la página se genera una sola vez y los días que faltan cambian a diario.
  const [now, setNow] = useState(0);
  useEffect(() => { setNow(Date.now()); }, []);
  const lead = "Becas para estudiar aunque el dinero no alcance, con requisitos claros, fechas y su web oficial.";
  if (!now) return <><PageHead at="/despega" title="Despega" lead={lead} /><p role="status">Cargando las becas...</p></>;
  const open = BECAS.filter((b) => stateOf(b, now) === "abierta").length;
  const list = [...BECAS].sort((a, b) => ORDER.indexOf(stateOf(a, now)) - ORDER.indexOf(stateOf(b, now)) || (nextDate(a, now)?.n ?? 0) - (nextDate(b, now)?.n ?? 0));
  const first = list.find((b) => stateOf(b, now) === "abierta") ?? list.find((b) => stateOf(b, now) === "pronto");
  return <>
    <PageHead at="/despega" title="Despega" lead={lead} fact={open ? { n: open, of: BECAS.length, text: open === 1 ? "beca con postulación abierta" : "becas con postulación abierta" } : { n: BECAS.length, text: "becas para revisar" }}><Guide id="despega" /></PageHead>
    {first && <div className="pen"><h2>{first.name}: {nextDate(first, now)!.text.toLowerCase()}</h2><p>{first.pitch}</p><a className="btn go" href={`#${first.id}`} onClick={() => document.getElementById(first.id)?.setAttribute("open", "")}>Ver requisitos</a></div>}
    <div data-tour="verificar"><Checker now={now} /></div>
    <h2 className="h">Todas las oportunidades</h2>
    <div className="becas" data-tour="becas">{list.map((b) => <Card key={b.id} b={b} now={now} />)}</div>
    <p className="sm mut" style={{ marginTop: 22, maxWidth: "70ch" }}>Cumbre no otorga becas ni cobra por informarte. Nunca te pediremos dinero ni contraseñas para postular. Las fechas pueden cambiar: la web oficial de cada beca siempre manda.</p>
  </>;
}

function Card({ b, now }: { b: Beca; now: number }) {
  const s = stateOf(b, now), near = nextDate(b, now), live = s === "abierta" || s === "pronto";
  const download = () => { const u = URL.createObjectURL(new Blob([becaCalendar(b, now)], { type: "text/calendar" })), a = document.createElement("a"); a.href = u; a.download = `${b.id}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); };
  const share = `https://wa.me/?text=${encodeURIComponent(`${b.name}. ${live ? near!.text + ". " : ""}${b.pitch} Mira los requisitos: ${location.origin}/despega#${b.id}`)}`;
  return <details className="beca" id={b.id}>
    <summary><span><b>{b.name}</b><small>{b.pitch}</small></span><em className={"tag " + s}>{near?.text ?? STATE[s]}</em></summary>
    <div>
      <p className="mut sm">{b.org}</p>
      {s === "revisar" ? <p className="not">No confirmamos esta beca desde el {day(b.checked)}. Mira las fechas en la web oficial.</p> : <><h3>Fechas</h3><ul>{b.dates.map((x) => <li key={x}>{x}</li>)}</ul></>}
      <h3>Para quién es</h3><ul>{b.who.map((x) => <li key={x}>{x}</li>)}</ul>
      <h3>Qué cubre</h3><ul>{b.covers.map((x) => <li key={x}>{x}</li>)}</ul>
      <h3>Qué hacer ahora</h3><ol>{b.steps.map((x) => <li key={x}>{x}</li>)}</ol>
      {b.note && <p>{b.note}</p>}
      <div className="row"><a className="btn go" href={b.url} target="_blank" rel="noopener noreferrer">Ir a la web oficial</a>
        {live && <><button type="button" onClick={download}>Avísame en mi calendario</button><a className="btn" href={becaGoogle(b)} target="_blank" rel="noopener noreferrer">Google Calendar</a></>}
        <a className="btn" href={share} target="_blank" rel="noopener noreferrer">Compartir por WhatsApp</a></div>
      <p className="sm mut" style={{ margin: "14px 0 0" }}>Fuente: {b.source}. Revisado el {day(b.checked)}.</p>
    </div>
  </details>;
}

function Checker({ now }: { now: number }) {
  const [me, setMe] = useState<Me | null>(null), [grade, setGrade] = useState("");
  const older = grade !== "" && !["1", "2", "3", "4"].includes(grade);
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget), v = (k: string) => f.get(k) as string | null;
    setMe({ age: Number(v("age")), grade: v("grade"), school: v("school"), top: v("top"), poor: v("poor"), teacher: v("teacher"), pre: v("pre") ?? "no" } as Me);
    setTimeout(() => document.getElementById("resultado")?.focus(), 0);
  }
  const res = me && BECAS.map((b) => ({ b, ...b.fit(me) })).map((r) => (r.can && stateOf(r.b, now) === "cerrada" && r.b.id !== "coar" ? { ...r, can: false, why: ["Esta convocatoria ya cerró."] } : r));
  const yes = res?.filter((r) => r.can) ?? [], no = res?.filter((r) => !r.can) ?? [];
  return <section className="card" style={{ maxWidth: 760, marginTop: 24 }} aria-labelledby="puedo">
    <h2 id="puedo">¿A qué puedo postular?</h2>
    <p style={{ marginTop: 8 }}>Responde y te mostramos qué opciones revisar. Tus respuestas no se guardan ni se envían.</p>
    <form onSubmit={submit} onChange={() => setMe(null)} className="ask-me">
      <div className="grid2">
        <label>Tu edad<input name="age" type="number" inputMode="numeric" min={11} max={60} required /></label>
        <label>Tu grado<select name="grade" required value={grade} onChange={(e) => setGrade(e.target.value)}><option value="">Elige</option>{GRADES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
        <label>Tu colegio<select name="school" required defaultValue=""><option value="">Elige</option><option value="publico">Público</option><option value="coar">COAR</option><option value="privado">Privado</option></select></label>
        {older && <label>¿Estás entre los preseleccionados de Beca 18-2027?<Pick name="pre" /></label>}
        {ASK.map(([k, t]) => <label key={k}>{t}<Pick name={k} /></label>)}
      </div>
      <button className="go">Ver mis opciones</button>
    </form>
    {res && <div id="resultado" tabIndex={-1} style={{ outline: 0, marginTop: 20 }} role="status">
      <h3>{yes.length ? `${yes.length === 1 ? "Hay 1 opción" : `Hay ${yes.length} opciones`} que te conviene revisar` : "Por ahora ninguna coincide contigo"}</h3>
      {!yes.length && <p style={{ marginTop: 8 }}>Eso puede cambiar: cada año abren convocatorias nuevas. Mira abajo qué te faltaría.</p>}
      {yes.map((r) => <div key={r.b.id} className="fit"><p><b>{r.b.name}</b>. {nextDate(r.b, now)?.text ?? STATE[stateOf(r.b, now)]}</p><p className="sm">Antes de postular, confirma:</p><ul className="sm">{r.why.map((w) => <li key={w}>{w}</li>)}</ul><a href={`#${r.b.id}`} onClick={() => document.getElementById(r.b.id)?.setAttribute("open", "")}>Ver requisitos completos</a></div>)}
      {no.length > 0 && <details><summary>Por qué no salen las otras</summary><ul className="sm">{no.map((r) => <li key={r.b.id}><b>{r.b.name}:</b> {r.why.join(" ")}</li>)}</ul></details>}
      <p className="sm mut" style={{ margin: "12px 0 0" }}>Es una orientación. Quien decide si cumples es la institución que otorga la beca.</p>
    </div>}
  </section>;
}
const Pick = ({ name }: { name: string }) => <select name={name} required defaultValue=""><option value="">Elige</option><option value="si">Sí</option><option value="no">No</option><option value="nose">No sé</option></select>;
