import type { Forecast } from "@/lib/stats";
import type { ExamType } from "@/lib/types";
import { EXAMS } from "@/lib/exams";

/** Aciertos necesarios para un puntaje, con la forma de equivocarse del alumno (o suponiendo que no deja en blanco). */
export const needed = (score: number, type: ExamType, er: number) => { const X = EXAMS[type]; return Math.min(X.total, Math.ceil((score + X.no * X.total * er) / (X.ok + X.no * er))); };

/** Cartilla con un círculo por pregunta: marcados los aciertos esperados, resaltados los que faltan para la meta. */
export function GoalSheet({ type, P, goal }: { type: ExamType; P: Forecast; goal: number }) {
  const total = EXAMS[type].total, have = P.ready ? Math.round(P.p * total) : 0, need = needed(goal, type, P.ready ? P.er : 1);
  return <>
    <div className="sheet" role="img" aria-label={P.ready ? `Aciertos esperados: ${have} de ${total}. Para tu meta necesitas ${need}.` : `Para tu meta necesitas ${need} aciertos de ${total}.`}>{Array.from({ length: total }, (_, i) => <i key={i} className={i < have ? "on" : i < need ? "goal" : ""} />)}</div>
    <div className="key">{P.ready && <span><i className="on" />{have} aciertos esperados</span>}{need > have && <span><i className="goal" />{P.ready ? `${need - have} por ganar` : `${need} aciertos para tu meta`}</span>}<span><i />{P.ready ? "Margen" : "No hacen falta"}</span></div>
  </>;
}
