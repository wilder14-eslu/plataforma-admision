import { checkVerify, handle, myPhone, signed, waOn, type Incoming } from "@/server/whatsapp";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/** Meta llama aquí una vez, al guardar la dirección del webhook. */
export function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  if (waOn() && p.get("hub.mode") === "subscribe" && checkVerify(p.get("hub.verify_token") ?? "")) return new Response(p.get("hub.challenge") ?? "", { headers: { "Content-Type": "text/plain" } });
  return new Response("No autorizado", { status: 403 });
}

type Hook = { entry?: { changes?: { value?: { metadata?: { phone_number_id?: string }; messages?: Incoming[] } }[] }[] };
export async function POST(req: Request) {
  if (!waOn()) return new Response("Apagado", { status: 503 });
  const raw = await req.text();
  if (raw.length > 200000 || !signed(raw, req.headers.get("x-hub-signature-256"))) return new Response("Firma inválida", { status: 401 });
  const origin = process.env.WA_SITE_URL ?? `https://${req.headers.get("x-forwarded-host") ?? req.headers.get("host")}`;
  let hook: Hook; try { hook = JSON.parse(raw); } catch { return new Response("Formato", { status: 400 }); }
  for (const c of hook.entry?.flatMap((e) => e.changes ?? []) ?? []) {
    if (!c.value || c.value.metadata?.phone_number_id !== myPhone()) continue;
    // Un error no se devuelve a Meta: lo reintentaría durante días. Queda en el registro, sin el texto ni el número.
    for (const m of c.value.messages ?? []) try { await handle(m, origin); } catch (e) { console.error("whatsapp", (e as Error).message.slice(0, 120)); }
  }
  return new Response("OK");
}
