import type { BecaData } from "./types";
import { DEPARTAMENTOS, MODALIDADES, type Modalidad } from "./beca-datos.ts";

export const BECA_DEFAULT: BecaData = { m: "ORD", se: "P", d: "Áncash", ex: "0", ot: "0", ie: "10", q: "", p1: "", n1: "", p2: "", n2: "", pr: "", en: "" };

/** Puntos por condiciones, requisito de notas y puntaje objetivo según las bases 2027. */
export function becaCalc(b: BecaData) {
  const m = MODALIDADES[b.m] ?? MODALIDADES.ORD;
  const sisfoh = b.se === "PE" ? 10 : b.se === "P" && b.m !== "ORD" ? 5 : 0, dep = DEPARTAMENTOS[b.d] ?? 0;
  const extra = sisfoh + dep + +b.ex + +b.ot;
  const target = m.referencia ? Math.min(120, Math.max(m.minimo, 2 * Math.ceil((m.referencia - extra) / 2))) : 0;
  let meets: boolean | null, detail = "";
  if (m.orden) {
    const o = [[b.p1, b.n1], [b.p2, b.n2]].map(([p, n]) => (+p > 0 && +n > 0 && +p <= +n ? +p <= Math.ceil(+n / m.orden) : null));
    meets = o.includes(false) ? false : o.includes(null) ? null : true;
    const c = (n: string) => (+n > 0 ? Math.ceil(+n / m.orden) : 0);
    detail = [c(b.n1) && `del penúltimo, hasta el puesto ${c(b.n1)}`, c(b.n2) && `del último, hasta el puesto ${c(b.n2)}`].filter(Boolean).join("; ");
  } else meets = b.pr === "" ? null : +b.pr >= 12;
  const grades = m.orden === 3 ? "tercio superior" : m.orden === 2 ? "medio superior" : "promedio mínimo de 12";
  return { m, extra, sisfoh, dep, target, meets, detail, grades, allowed: !(b.m === "ORD" && b.se === "N") };
}
/** Proporción de preseleccionados 2027 con ese puntaje o más. */
export const shareAbove = (m: Modalidad, s: number) => Object.entries(m.conteo).reduce((a, [k, v]) => a + (+k >= s ? v : 0), 0) / m.preseleccionados;
