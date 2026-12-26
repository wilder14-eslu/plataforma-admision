export type ExamType = "UNASAM" | "BECA18";
export type Mode = "SIMULACRO" | "PRACTICA";
/** `texto` reemplaza a la imagen cuando la lectura ya está escrita. `angosta` es la misma imagen con renglones cortos, para celular. */
export type Capture = { src: string; ancho: number; alto: number; texto?: string; angosta?: { src: string; ancho: number; alto: number } };

export type Question = {
  id: number; numero: number; curso: string; tema: string; dificultad: 1 | 2 | 3;
  /** Los ejercicios de práctica no salen de un examen: no tienen escaneo. */
  captura: Capture | null; lectura: Capture | null;
  /** Pregunta escrita: enunciado y alternativas en HTML propio, con las fórmulas de LaTeX ya convertidas. */
  texto?: { e: string; o: string[] };
  clave: string; claveDudosa: boolean; solucion: string;
  /** La pregunta del examen admitía más de una respuesta y se cambió por otra similar. `captura` guarda el escaneo de la original. */
  adaptada?: boolean;
  // Campos que agrega la web al cargar el archivo del examen.
  key: number; options: number; examId: string; examName: string; type: ExamType;
};

export type ExamInfo = { id: string; nombre: string; tipo: ExamType; opciones: number; preguntas: number; pesoCapturasKB: number };

/** Respuesta a una pregunta: a = alternativa marcada (0 a 4) o null en blanco; s = segundos. */
export type Answer = { n: number; a: number | null; s: number };
/** Simulacro o práctica terminada. */
export type Attempt = { id: string; at: number; type: ExamType; mode: Mode; answers: Answer[] };

export type BecaData = {
  m: string; se: "PE" | "P" | "N"; d: string; ex: string; ot: string; ie: string; q: string;
  p1: string; n1: string; p2: string; n2: string; pr: string; en: string;
};
export type Profile = { nombre: string; meta: "UNASAM" | "BECA18" | "AMBOS"; carrera: string | null; beca: Partial<BecaData> };
export type Plan = {
  start: string; exam: string | null; days: number[]; minutes: number;
  sim: "CORTO" | "COMPLETO"; done: string[];
};
export type Note = { id: string; resource: string; page: number | null; text: string; at: number };
/** Práctica programada por el alumno: qué cursos, qué día y a qué hora. */
export type Task = { id: string; type: ExamType; courses: string[]; topic: string | null; date: string; time: string; n: number };
