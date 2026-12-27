"use client";
import { PageHead } from "@/components/page-head";
import { Guide } from "@/components/guide";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ExamType, Plan } from "@/lib/types";
import { useBank, useSession } from "@/components/session";
import { newRun, runningKey } from "@/components/exam";
import { SessionText } from "@/components/session-text";
import { Chips } from "@/components/ui";
import { EXAMS, UNASAM_DATE, toggle } from "@/lib/exams";
import { DAYS, addDays, day, daysBetween, defaultPlan, iso, monday, sessionQuestions, week, type Session } from "@/lib/plan";
import { writeLocal } from "@/lib/store";

export default function PlanPage() {
  const s = useSession(), router = useRouter(), [type, setType] = useState<ExamType>(s.profile!.meta === "BECA18" ? "BECA18" : "UNASAM");
  const { bank, error, retry } = useBank(type), [offset, setOffset] = useState(0), [msg, setMsg] = useState("");
  const saved = s.plans[type], P = saved ?? defaultPlan(type), today = iso(new Date()), hoy = day(today), mon = addDays(monday(hoy), 7 * offset);
  const fail = () => setMsg("No se pudo guardar el cambio. Revisa tu conexión.");
  const change = (x: Partial<Plan>) => { setMsg(""); void s.savePlan(type, { ...P, ...x }).catch(fail); };
  const left = P.exam ? daysBetween(hoy, day(P.exam)) : null, hours = Math.round((P.days.length * P.minutes) / 6) / 10;
  const begin = (o: Session) => { writeLocal(runningKey(s.user!.id), newRun(type, o.kind === "sim" ? "SIMULACRO" : "PRACTICA", sessionQuestions(o, type, bank!.list, bank!.by, s.history), o.date)); router.push("/simulador?empezar=1"); };
  return <>
    <PageHead at="/plan" title="Mi plan de estudio" lead="Di cuándo puedes estudiar. El plan da más sesiones a los cursos que más pesan y a los que más te cuestan." fact={saved && P.days.length ? { n: P.done.filter((d) => +day(d) >= +monday(hoy)).length, of: P.days.length, text: "sesiones hechas esta semana" } : null}><Guide id="plan" /></PageHead>
    <Chips label="Examen" items={Object.values(EXAMS).map((e) => e.name)} isOn={(x) => x === EXAMS[type].name} onPick={(x) => { setType(x === EXAMS.UNASAM.name ? "UNASAM" : "BECA18"); setOffset(0); }} />
    <div className="grid3" data-tour="fecha">
      <label>Fecha del examen<input type="date" value={P.exam ?? ""} onChange={(e) => { setOffset(0); change({ exam: e.target.value || null }); }} /></label>
      <label>Minutos por día<select value={P.minutes} onChange={(e) => change({ minutes: +e.target.value })}><option value={30}>30 minutos</option><option value={45}>45 minutos</option><option value={60}>1 hora</option><option value={90}>1 hora y media</option><option value={120}>2 horas</option></select></label>
      <label>Simulacro semanal<select value={P.sim} onChange={(e) => change({ sim: e.target.value as Plan["sim"] })}><option value="CORTO">Corto, en el tiempo de un día</option><option value="COMPLETO">Examen completo</option></select></label>
    </div>
    <div data-tour="dias"><p className="sm" style={{ margin: "14px 0 0" }}>Días de estudio</p>
    <Chips label="Días de estudio" items={[1, 2, 3, 4, 5, 6, 0].map((d) => DAYS[d])} isOn={(x) => P.days.includes(DAYS.indexOf(x))} onPick={(x) => change({ days: toggle(P.days, DAYS.indexOf(x)) })} /></div>
    {msg && <p className="not" role="alert">{msg}</p>}
    <p aria-live="polite">{left === null ? `Sin fecha de examen el plan sigue semana a semana. ${type === "BECA18" ? "La fecha de la convocatoria 2028 aún no se anuncia: agrégala cuando PRONABEC la publique. " : ""}` : left > 0 ? <>Faltan <b>{left} días</b>. </> : left === 0 ? <b>Hoy es el examen. </b> : "La fecha del examen ya pasó: cámbiala para un plan nuevo. "}{P.days.length ? `Estudias ${P.days.length} ${P.days.length === 1 ? "día" : "días"} por semana, unas ${hours} horas. ` : "Elige al menos un día de estudio. "}{P.done.length > 0 && <b>{P.done.length} {P.done.length === 1 ? "sesión hecha" : "sesiones hechas"}. </b>}{type === "UNASAM" && P.exam === UNASAM_DATE && <span className="mut sm">Fecha del ordinario 2027-I según el cronograma de UNASAM.</span>}</p>
    {!saved && <p><button className="go" data-tour="empezar" onClick={() => change({})}>Empezar este plan</button></p>}
    <div className="row" style={{ marginTop: 24 }}><h2 style={{ marginRight: "auto" }}>{offset === 0 ? "Esta semana" : offset === 1 ? "Próxima semana" : "Semana del " + mon.toLocaleDateString("es-PE", { day: "numeric", month: "long" })}</h2><button disabled={!offset} onClick={() => setOffset(offset - 1)}>Semana anterior</button><button disabled={!!P.exam && daysBetween(addDays(mon, 7), day(P.exam)) < 0} onClick={() => setOffset(offset + 1)}>Semana siguiente</button></div>
    {error ? <p>No se pudieron cargar las preguntas. <button onClick={retry}>Intentar otra vez</button></p> : !bank ? <p role="status">Cargando tu plan...</p>
      : week(P, type, mon, bank.list, bank.by, s.history).filter((o) => o.kind !== "before").map((o) => {
        const now = o.date === today, active = o.kind === "sim" || o.kind === "study", done = P.done.includes(o.date);
        return <div key={o.date} className={"dy" + (now ? " now" : "")} data-tour={now ? "hoy" : undefined}><p><b>{now ? "Hoy" : DAYS[o.d.getDay()]}</b> <span className="mut sm">{o.d.toLocaleDateString("es-PE", { day: "numeric", month: "short" })}</span></p><p><SessionText o={o} type={type} /></p>
          <div className="row">{active && saved && (done ? <><span className="okt">Hecho</span>{now && <button onClick={() => void s.setDone(type, o.date, false).catch(fail)}>Desmarcar</button>}</> : now ? <><button className="go" onClick={() => begin(o)}>Empezar</button><button onClick={() => void s.setDone(type, o.date, true).catch(fail)}>Ya lo hice</button></> : o.d < hoy ? <span className="mut sm">Sin registrar</span> : null)}</div></div>;
      })}
    <p className="mut sm">Si te saltas un día, no lo acumules: sigue con el de hoy. Las semanas futuras cambian según tus resultados.</p>
  </>;
}
