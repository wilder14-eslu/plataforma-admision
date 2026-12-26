"use client";
import type { Attempt } from "@/lib/types";
import type { Bank } from "@/lib/bank";
import { STATE_TEXT, nextTopics, topicMap, topicQuestions, type Topic } from "@/lib/topics";

const questions = (n: number) => (n === 1 ? "1 pregunta" : `${n} preguntas`);

export function TopicMap({ bank, history, onPractice }: { bank: Bank; history: Attempt[]; onPractice: (ids: number[]) => void }) {
  const map = topicMap(bank.list, history), first = nextTopics(map), courses = [...new Set(map.map((t) => t.course))];
  const go = (t: Topic) => onPractice(topicQuestions(t, bank.list, history));
  const done = (l: Topic[]) => l.filter((t) => t.state === "dominado" || t.state === "bien").length;
  return <section aria-labelledby="mapa">
    <h2 className="h" id="mapa">Mapa de temas</h2>
    <p>Vas bien en <b>{done(map)} de {map.length}</b> temas que ya salieron en el examen.</p>
    {first.length > 0 && <><h3>Te conviene empezar por</h3><ol className="next">{first.map((t) => <li key={t.course + t.topic}><p><b>{t.topic}</b><br /><span className="mut sm">{t.course}. {questions(t.total)} en los exámenes; {t.seen ? `acertaste ${t.ok} de ${t.seen}` : "todavía no lo practicas"}.</span></p><button onClick={() => go(t)} aria-label={`Practicar ${t.topic}`}>Practicar</button></li>)}</ol></>}
    <h3>Todos los temas por curso</h3>
    {courses.map((c) => { const l = map.filter((t) => t.course === c); return <details className="a" key={c}><summary><b>{c}</b><span className="mut sm">{done(l)} de {l.length}</span></summary>
      <ul className="topics">{l.map((t) => <li key={t.topic}><p>{t.topic}<br /><span className="sm mut">{t.seen ? `${t.ok} de ${t.seen} bien, ` : ""}{questions(t.total)} en total</span></p><span className={"st " + t.state}>{STATE_TEXT[t.state]}</span><button onClick={() => go(t)} aria-label={`Practicar ${t.topic}`}>Practicar</button></li>)}</ul></details>; })}
    <p className="mut sm">Un tema queda dominado con 3 preguntas o más y al menos 80% bien. Si fallas una pregunta, acertarla vuelve a contar 12 horas después.</p>
  </section>;
}
