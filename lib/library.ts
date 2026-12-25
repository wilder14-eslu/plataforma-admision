export type Book = { id: string; title: string; detail: string; pages: number; type: "UNASAM" | "BECA18" };
const u = (s: string, pages: number): Book => ({ id: `Solucionario_UNASAM_${s}_Area_A`, title: `UNASAM ${s}, Área A`, detail: "80 preguntas con clave propuesta y solución paso a paso", pages, type: "UNASAM" });
const b = (s: string, pages: number): Book => ({ id: `Solucionario_Beca18_${s}`, title: `Beca 18, convocatoria ${s}`, detail: "60 preguntas con clave oficial y solución paso a paso", pages, type: "BECA18" });
// Para sumar un solucionario: copia el PDF en public/pdf y agrega una línea aquí.
export const BOOKS: Book[] = [u("2026-II", 25), u("2026-I", 27), u("2025-II", 28), u("2025-I", 25), u("2024-II", 29), b("2025", 36), b("2024", 39), b("2023", 30)];
