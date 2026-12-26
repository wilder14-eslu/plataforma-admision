import { checkVerify, handle, myPhone, signed, waOn, type Incoming } from "@/server/whatsapp";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/** Deja rastro de por qué un aviso no se atendió. Nunca escribe el texto, el número ni las claves. */
const note = (why: string) => console.error("whatsapp", why);

/** Meta llama aquí una vez, al guardar la dirección del webhook. */
export function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  if (waOn() && p.get("hub.mode") === "subscribe" && checkVerify(p.get("hub.verify_token") ?? "")) return new Response(p.get("hub.challenge") ?? "", { headers: { "Content-Type": "text/plain" } });
  return new Response("No autorizado", { status: 403 });
}

type Hook = { entry?: { changes?: { value?: { metadata?: { phone_number_id?: string }; messages?: Incoming[] } }[] }[] };
export async function POST(req: Request) {
  if (!waOn()) { note("apagado: falta un secreto"); return new Response("Apagado", { status: 503 }); }
  const raw = await req.text();
  const sign = req.headers.get("x-hub-signature-256");
  if (raw.length > 200000 || !signed(raw, sign)) { if (sign) note("firma distinta: revisa WA_APP_SECRET"); return new Response("Firma inválida", { status: 401 }); }
  const origin = process.env.WA_SITE_URL ?? `https://${req.headers.get("x-forwarded-host") ?? req.headers.get("host")}`;
  let hook: Hook; try { hook = JSON.parse(raw); } catch { return new Response("Formato", { status: 400 }); }
  let seen = 0;
  for (const c of hook.entry?.flatMap((e) => e.changes ?? []) ?? []) {
    if (!c.value) continue;
    if (c.value.metadata?.phone_number_id !== myPhone()) { note("aviso de otro número de WhatsApp"); continue; }
    // Un error no se devuelve a Meta: lo reintentaría durante días. Queda en el registro, sin el texto ni el número.
    for (const m of c.value.messages ?? []) try { seen++; await handle(m, origin); note("mensaje atendido"); } catch (e) { note("falló: " + (e as Error).message.slice(0, 120)); }
  }
  if (!seen) note("aviso sin mensajes");
  return new Response("OK");
}
