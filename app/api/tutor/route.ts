import { createClient } from "@aws-amplifygen3/backend-client-js";
import { ask, tutorOn, type Turn } from "@/server/tutor";
import { SAY, guard, scrub } from "@/server/guard";

export const dynamic = "force-dynamic";
export const maxDuration = 30;
const say = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const str = (x: unknown, max: number) => (typeof x === "string" ? x.trim().slice(0, max) : "");

/** Orden: filtros gratis, cupo en la base y recién entonces la IA. Nada de esto se guarda, salvo que hubo una consulta. */
export async function POST(req: Request) {
  const url = process.env.AMPLIFY_BACKEND_URL, key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
  const token = req.headers.get("authorization")?.match(/^Bearer (\S+)$/)?.[1];
  if (!url || !key || !tutorOn()) return say({ error: "APAGADO" }, 503);
  if (!token) return say({ error: "SESION" }, 401);
  if (Number(req.headers.get("content-length") ?? 0) > 12000) return say({ error: "LARGO" }, 413);
  let b: { q?: unknown; prev?: unknown; question?: unknown; aviso?: unknown; permiso?: unknown };
  try { b = await req.json(); } catch { return say({ error: "FORMATO" }, 400); }
  const q = scrub(str(b?.q, 400)), aviso = str(b?.aviso, 20), permiso = str(b?.permiso, 10);
  if (q.length < 3 || !aviso || !["MAYOR", "APODERADO"].includes(permiso)) return say({ error: "FORMATO" }, 400);
  const prev: Turn[] = (Array.isArray(b.prev) ? b.prev : []).slice(-2).map((t) => ({ q: scrub(str(t?.q, 400)), a: str(t?.a, 900) })).filter((t) => t.q && t.a);

  const stop = guard(q);
  if (stop) return say({ kind: stop === "crisis" ? "APOYO" : "FUERA", text: SAY[stop], sources: [] });

  const { error } = await createClient(url, key, { webTokenProvider: () => Promise.resolve(token) }).from("consulta_tutor").insert({ aviso, permiso });
  if (error) {
    const cap = error.message?.match(/TOPE_(DIA|MES)/)?.[0];
    if (cap) return say({ error: cap }, 429);
    return say({ error: error.code === "42501" || error.code?.startsWith("PGRST3") ? "SESION" : "FALLO" }, error.code === "42501" ? 401 : 502);
  }
  try {
    const r = await ask(q, prev, Number.isInteger(b.question) ? (b.question as number) : undefined);
    return say(r.kind === "APOYO" ? { ...r, text: SAY.crisis } : r.kind === "FUERA" ? { ...r, text: SAY.adult } : r);
  } catch (e) { console.error("tutor", (e as Error).name); return say({ error: "FALLO" }, 502); }
}
