import type { ExamType } from "@/lib/types";
import type { Session } from "@/lib/plan";
import { EXAMS } from "@/lib/exams";

export function SessionText({ o, type }: { o: Session; type: ExamType }) {
  switch (o.kind) {
    case "exam": return <><b>Día del examen.</b> Llega con tiempo y con tu documento.</>;
    case "rest": return <><b>Descanso.</b> Prepara tus documentos y duerme bien.</>;
    case "sim": return <><b>{o.n === EXAMS[type].total ? "Examen completo" : "Simulacro corto"}</b>: {o.n} preguntas de todos los cursos, {o.min} minutos.</>;
    case "study": return <><b>{o.course}</b>: {o.topic!.toLowerCase()}. {o.n} preguntas en {o.min} minutos y {o.review} para repasar errores.</>;
    case "after": return <span className="mut">Después del examen</span>;
    default: return <span className="mut">Libre</span>;
  }
}
