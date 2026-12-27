"use client";
import { PageHead } from "@/components/page-head";
import { Guide } from "@/components/guide";
import { useState } from "react";
import Link from "next/link";
import type { ExamType, Task } from "@/lib/types";
import { useBank, useSession } from "@/components/session";
import { DailyChat } from "@/components/daily-chat";
import { DailyForm } from "@/components/daily-form";
import { useAgenda } from "@/components/use-agenda";
import { hasBackend } from "@/lib/backend";
import { SITE } from "@/lib/site";
import { calendarFile, courseText, googleLink, typeName, whenText } from "@/lib/daily";

export default function Daily() {
  const s = useSession(), { due, next } = useAgenda(), [type, setType] = useState<ExamType>(s.profile!.meta === "BECA18" ? "BECA18" : "UNASAM");
  const [open, setOpen] = useState<Task | null>(null), [msg, setMsg] = useState(""), now = open ?? due[0] ?? null;
  const F = useBank(type), B = useBank(now?.type ?? type);
  const url = typeof location === "undefined" ? "" : location.origin + "/diario";
  const remove = (t: Task) => void s.deleteTask(t.id).then(() => setMsg(""), () => setMsg("No se pudo quitar. Revisa tu conexión."));
  const download = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([calendarFile(next, url)], { type: "text/calendar" })); a.download = "practicas.ics"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  if (F.error || B.error) return <><h1>Práctica diaria</h1><p className="not">No se pudieron cargar los ejercicios. <button onClick={() => { F.retry(); B.retry(); }}>Intentar otra vez</button></p></>;
  if (!F.bank || !B.bank) return <p role="status">Cargando ejercicios...</p>;
  return <>
    <PageHead at="/diario" title="Práctica diaria" lead="Unos pocos ejercicios cada día. Tú eliges el curso y la hora." fact={next.length + due.length ? { n: next.length + due.length, text: next.length + due.length === 1 ? "práctica por resolver" : "prácticas por resolver" } : null}><Guide id="diario" /></PageHead>
    {hasBackend && SITE.whatsapp && <div className="row" style={{ margin: "14px 0" }}><span>¿Prefieres resolver en un chat?</span><Link className="btn" href="/whatsapp" prefetch={false}>Usar el bot de WhatsApp</Link></div>}
    {/* Se fija la práctica abierta para que no cambie al terminarla. */}
    {now && <DailyChat key={now.id} task={now} bank={B.bank} onClose={() => { setOpen(null); scrollTo(0, 0); }} pin={() => setOpen(now)} />}
    <div className="home" style={{ marginTop: 28 }}>
      <section><h2 style={{ marginBottom: 14 }}>Programar</h2><DailyForm type={type} setType={setType} bank={F.bank} onSaved={(n) => setMsg(n === 1 ? "Práctica programada." : `${n} prácticas programadas.`)} /></section>
      <section data-tour="proximas"><h2>Próximas</h2><p role="status" className="okt" style={{ margin: msg ? "8px 0" : 0 }}>{msg}</p>
        {!next.length && !due.length && <p style={{ marginTop: 12 }}>Todavía no hay ninguna. Empieza con una para mañana.</p>}
        <ul className="todo">{[...due.filter((t) => t.id !== now?.id), ...next].slice(0, 12).map((t) => <li key={t.id}><p><b>{courseText(t)}</b><br /><span className="mut sm">{whenText(t)}. {t.n} {t.n === 1 ? "ejercicio" : "ejercicios"}{s.profile!.meta === "AMBOS" && `, ${typeName(t.type)}`}{due.includes(t) && ", pendiente"}</span></p>
          <details className="menu"><summary>Opciones</summary><div className="row"><button onClick={() => { setOpen(t); scrollTo(0, 0); }}>Resolver ahora</button>{!due.includes(t) && <a className="btn" href={googleLink(t, url)} target="_blank" rel="noreferrer">Google Calendar</a>}<button onClick={() => remove(t)}>Quitar</button></div></details></li>)}</ul>
        {next.length > 12 && <p className="mut sm">Y {next.length - 12} más.</p>}
        {next.length > 0 && <><h3 style={{ margin: "22px 0 8px" }}>Aviso en tu celular</h3><p>Pásalas a tu calendario y te avisará a la hora, aunque la web esté cerrada.</p><button onClick={download}>Agregar todas al calendario</button></>}
      </section>
    </div>
  </>;
}
