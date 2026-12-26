import type { Attempt } from "./types";
import { readLocal, writeLocal } from "./store";

/** Simulacro hecho sin cuenta. Queda solo en este equipo hasta que la persona cree su cuenta. */
const KEY = "adm.prueba", KEEP = 24 * 36e5;
export const keepGuest = (a: Attempt) => writeLocal(KEY, a);
/** Lo entrega una sola vez y lo borra. Con más de un día se descarta: en un equipo compartido podría ser de otra persona. */
export function takeGuest(now = Date.now()): Attempt | null {
  const a = readLocal<Attempt | null>(KEY, null); writeLocal(KEY, null);
  return a && now - a.at < KEEP ? a : null;
}
