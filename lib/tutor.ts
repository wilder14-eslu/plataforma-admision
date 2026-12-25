import { backend, hasBackend } from "./backend";
export type Permit = "MAYOR" | "APODERADO";
export type TutorReply = { kind: "MATERIAL" | "GENERAL" | "FUERA" | "APOYO"; text: string; sources: string[] };
export type TutorTurn = { q: string; a: string };
/** Si cambia el aviso, cambia esta fecha: se vuelve a pedir el permiso. */
export const NOTICE = "2026-12-25";
export const tutorKey = (user: string) => `adm.${user}.tutor`;
const FAIL: Record<string, string> = {
  APAGADO: "El tutor con IA no está disponible por ahora. El asistente, los ejercicios y las resoluciones siguen funcionando.",
  TOPE_DIA: "Ya usaste tus 15 preguntas de hoy al tutor. Mañana tienes otras 15.",
  TOPE_MES: "El tutor llegó a su límite de este mes. El asistente y las resoluciones siguen funcionando.",
  SESION: "Tu sesión venció. Vuelve a ingresar desde Mi cuenta.",
};
export async function askTutor(q: string, prev: TutorTurn[], permiso: Permit, question?: number): Promise<TutorReply> {
  if (!hasBackend) throw new Error("El tutor con IA se activa cuando la web está en AWS. En modo de prueba no responde.");
  const fail = () => new Error("No se pudo obtener la respuesta. Intenta otra vez en un momento.");
  let r: Response;
  try {
    const { data } = await backend().auth.getSession(), token = data?.session?.access_token; if (!token) throw new Error("SESION");
    r = await fetch("/api/tutor", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ q, prev, permiso, aviso: NOTICE, question }) });
  } catch (e) { throw (e as Error).message === "SESION" ? new Error(FAIL.SESION) : fail(); }
  const b = (await r.json().catch(() => ({}))) as TutorReply & { error?: string };
  if (!r.ok || b.error) throw b.error && FAIL[b.error] ? new Error(FAIL[b.error]) : fail();
  return b;
}
