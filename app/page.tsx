"use client";
import { PageHead } from "@/components/page-head";
import { FirstSteps, Tour } from "@/components/tour";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { ExamType } from "@/lib/types";
import { useBank, useSession } from "@/components/session";
import { loadRunning, newRun, runningKey, type Running } from "@/components/exam";
import { GoalSheet, needed } from "@/components/goal-sheet";
import { SessionText } from "@/components/session-text";
import { Chips } from "@/components/ui";
import { CAREERS, EXAMS, byReading, pick } from "@/lib/exams";
import { BECA_DEFAULT, becaCalc } from "@/lib/beca";
import { forecast, pendingErrors } from "@/lib/stats";
import { dueReview } from "@/lib/review";
import { weekStreak } from "@/lib/streak";
import { useAgenda } from "@/components/use-agenda";
import { courseText } from "@/lib/daily";
import { day, daysBetween, iso, monday, sessionQuestions, week } from "@/lib/plan";
import { writeLocal } from "@/lib/store";
import { hasBackend } from "@/lib/backend";
import { SITE } from "@/lib/site";

export default function Home() {
  const { due: daily } = useAgenda();
  const s = useSession(), router = useRouter(), meta = s.profile!.meta, [type, setType] = useState<ExamType>(meta === "BECA18" ? "BECA18" : "UNASAM");
  const { bank, error, retry } = useBank(type), [saved, setSaved] = useState<Running | null>(null), today = iso(new Date()), plan = s.plans[type];
  useEffect(() => { setSaved(loadRunning(s.user!.id)); }, [s.user]);
  const now = useMemo(() => (plan && bank ? week(plan, type, monday(day(today)), bank.list, bank.by, s.history).find((x) => x.date === today) : undefined), [plan, bank, type, today, s.history]);
  if (error) return <><h1>No se pudieron cargar las preguntas</h1><p style={{ marginTop: 12 }}>Revisa tu conexión a internet.</p><button className="go" onClick={retry}>Intentar otra vez</button></>;
  if (!bank) return <p role="status">Cargando tu avance...</p>;

  const go = (r: Running) => { writeLocal(runningKey(s.user!.id), r); router.push("/simulador?empezar=1"); };
  const P = forecast(s.history, bank.by, type), mine = s.history.filter((h) => h.type === type), due = dueReview(s.history, bank.by), B = becaCalc({ ...BECA_DEFAULT, ...s.profile!.beca });
  const car = s.profile!.carrera && CAREERS[s.profile!.carrera] ? s.profile!.carrera : "Ingeniería Civil", goal = type === "UNASAM" ? CAREERS[car][0] : Math.max(B.target, B.m.minimo), max = EXAMS[type].total * EXAMS[type].ok;
  const left = plan?.exam ? daysBetween(day(today), day(plan.exam)) : null, session = now && (now.kind === "sim" || now.kind === "study") && !plan!.done.includes(today) ? now : null, sims = 4 - P.used.length;
  const weekDone = plan ? plan.done.filter((d) => +day(d) >= +monday(day(today))).length : 0, gap = needed(goal, type, P.ready ? P.er : 1) - Math.round(P.p * EXAMS[type].total);
  const streak = weekStreak(s.history), wrong = pendingErrors(mine, bank.by), first = Math.round((10 * EXAMS[type].seconds) / 60);
  const steps = [
    { name: "Mide cómo estás", text: `Resuelve 10 preguntas en ${first} minutos. Empieza con el botón del recuadro amarillo.`, done: mine.length > 0 },
    { name: "Arma tu plan", text: "Elige qué días y cuántos minutos puedes estudiar. Los cursos se reparten solos según tus errores.", done: !!plan, action: <Link className="btn" href="/plan" prefetch={false}>Crear mi plan</Link> },
    { name: "Practica lo que fallaste", text: "En una práctica no corre el tiempo, puedes pedir una pista y ves la solución al momento.", done: mine.some((h) => h.mode === "PRACTICA"), action: wrong.length ? <button onClick={() => go(newRun(type, "PRACTICA", wrong.slice(0, 20).sort((a, b) => byReading(bank.by.get(a)!, bank.by.get(b)!))))}>{wrong.length === 1 ? "Practicar mi error" : `Practicar mis errores (${Math.min(20, wrong.length)})`}</button> : <Link className="btn" href="/simulador" prefetch={false}>Elegir un tema</Link> },
    { name: "Programa tu práctica diaria", text: "Elige un curso y una hora. Unos pocos ejercicios cada día ayudan más que muchos en uno solo.", done: s.tasks.length > 0, action: <Link className="btn" href="/diario" prefetch={false}>Programar</Link> },
  ];
  return <>
    <PageHead at="/" title={`Hola, ${s.profile!.nombre}`} lead={left !== null && left > 0 ? `Faltan ${left} días para el examen.${plan!.days.length > 0 ? ` Esta semana llevas ${weekDone} de ${plan!.days.length} sesiones.` : ""}` : "Cada pregunta que resuelves te acerca a tu meta."} fact={P.ready ? { n: P.points(P.p), of: goal, text: `puntos: tu pronóstico frente a tu meta` } : { n: P.used.length, of: 4, text: "simulacros para ver tu pronóstico" }}>
      {streak.weeks > 1 ? <p><b>Llevas {streak.weeks} semanas seguidas practicando.</b>{!streak.thisWeek && " Haz una práctica esta semana para sumar otra."}</p> : streak.weeks === 1 && !streak.thisWeek ? <p>Practicaste la semana pasada. Haz una práctica esta semana y serán 2 seguidas.</p> : null}</PageHead>
    <Tour user={s.user!.id} name={s.profile!.nombre} fresh={!s.history.length} />
    {/* Una sola acción principal: lo que conviene hacer ahora. */}
    <div className="pen" data-tour="hoy">{saved
      ? <><h2>Sigue donde te quedaste</h2><p>{Object.keys(saved.a).length} de {saved.ids.length} preguntas respondidas.</p><button className="go" onClick={() => router.push("/simulador?empezar=1")}>Continuar</button></>
      : daily.length ? <><h2>Te llegó tu práctica de {courseText(daily[0])}</h2><p>{daily[0].n} {daily[0].n === 1 ? "ejercicio" : "ejercicios"}. El bot te espera para corregirlos contigo.</p><Link className="btn go" href="/diario" prefetch={false}>Resolver</Link></>
      : !mine.length ? <><h2>Empieza por saber cómo estás</h2><p>10 preguntas de todos los cursos, {Math.round((10 * EXAMS[type].seconds) / 60)} minutos. Con eso el plan apunta a lo que te falta.</p><button className="go" onClick={() => go(newRun(type, "SIMULACRO", pick(bank.list, 10)))}>Empezar diagnóstico</button></>
      : session ? <><h2>Tu sesión de hoy</h2><p><SessionText o={session} type={type} /></p><button className="go" onClick={() => go(newRun(type, session.kind === "sim" ? "SIMULACRO" : "PRACTICA", sessionQuestions(session, type, bank.list, bank.by, s.history), today))}>Empezar</button></>
      : due.length ? <><h2>Repasa lo que fallaste</h2><p>{due.length === 1 ? "1 pregunta" : `${due.length} preguntas`} para hoy. Repetirlas con días de por medio ayuda a no olvidarlas.</p><button className="go" onClick={() => go(newRun(type, "PRACTICA", due.slice(0, 20).sort((a, b) => byReading(bank.by.get(a)!, bank.by.get(b)!))))}>Repasar</button></>
      : <><h2>{plan ? "Vas al día" : "Arma tu plan de la semana"}</h2><p>{plan ? "Si quieres avanzar más, haz un simulacro rápido de 10 preguntas." : "Elige tus días y minutos; el plan reparte los cursos según tus errores."}</p>{plan ? <button className="go" onClick={() => go(newRun(type, "SIMULACRO", pick(bank.list, 10)))}>Hacer 10 preguntas</button> : <Link className="btn go" href="/plan" prefetch={false}>Crear mi plan</Link>}</>}</div>
    <FirstSteps user={s.user!.id} steps={steps} />
    {meta === "AMBOS" && <Chips label="Examen" items={Object.values(EXAMS).map((e) => e.name)} isOn={(x) => x === EXAMS[type].name} onPick={(x) => setType(x === EXAMS.UNASAM.name ? "UNASAM" : "BECA18")} />}
    <div className="home">
      <section><div data-tour="meta"><h2>{type === "UNASAM" ? `Tu cartilla para ${car}` : `Tu cartilla para ${B.m.nombre}`}</h2>
        <GoalSheet type={type} P={P} goal={goal} /></div>
        <p style={{ marginTop: 14 }}>{type === "UNASAM" ? `La meta es ${goal} de ${max}: el puntaje del último ingresante en 2026-I. Cambia en cada proceso.` : `La meta es ${goal} de ${max}, según las reglas de 2027 y tus condiciones.`} {P.ready ? (gap <= 0 ? "Hoy tu pronóstico ya la alcanza: mantén el ritmo." : "") : mine.length ? `Te ${sims === 1 ? "falta 1 simulacro" : `faltan ${sims} simulacros`} de 10 o más preguntas para calcular tu pronóstico.` : ""}</p>
        <div className="row" style={{ gap: "4px 22px" }}><Link href="/progreso" prefetch={false}>Ver mi progreso completo</Link>{type === "UNASAM" && <Link href="/puntajes" prefetch={false}>Puntajes de la carrera desde 2016</Link>}</div></section>
      <section><h2>También puedes</h2><ul className="todo">
        {due.length > 0 && <li><p><b>Repasar errores</b><br /><span className="mut sm">{due.length} para hoy</span></p><button onClick={() => go(newRun(type, "PRACTICA", due.slice(0, 20)))}>Repasar</button></li>}
        <li><p><b>Practicar un tema</b><br /><span className="mut sm">{bank.list.length} preguntas por curso y dificultad</span></p><Link className="btn" href="/simulador" prefetch={false}>Elegir</Link></li>
        <li><p><b>Programar práctica diaria</b><br /><span className="mut sm">Tú eliges curso, día y hora</span></p><Link className="btn" href="/diario" prefetch={false}>Programar</Link></li>
        <li><p><b>Buscar una beca</b><br /><span className="mut sm">Requisitos y fechas de becas para estudiar en el Perú</span></p><Link className="btn" href="/despega" prefetch={false}>Ver becas</Link></li>
        {hasBackend && SITE.whatsapp && <li><p><b>Practicar por WhatsApp</b><br /><span className="mut sm">Resuelve tu práctica en un chat con el bot</span></p><Link className="btn" href="/whatsapp" prefetch={false}>Usar el bot</Link></li>}
        <li><p><b>{plan ? "Ver mi plan" : "Crear mi plan"}</b><br /><span className="mut sm">Según tus días y tus errores</span></p><Link className="btn" href="/plan" prefetch={false}>Abrir</Link></li>
        <li><p><b>Preguntar al asistente</b><br /><span className="mut sm">Puntajes, fechas y soluciones</span></p><Link className="btn" href="/asistente" prefetch={false}>Preguntar</Link></li>
      </ul></section>
    </div>
  </>;
}
