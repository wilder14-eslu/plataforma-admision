"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "./session";
import { hasBackend } from "@/lib/backend";
import { SITE } from "@/lib/site";
import type { WaLink } from "@/lib/store";

const chat = (text: string) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
/** Conecta el WhatsApp del alumno. No escribe su número: envía un código desde su celular y así queda comprobado. */
export function WhatsApp() {
  const { store } = useSession(), [v, setV] = useState<WaLink | null>(null), [step, setStep] = useState<"idle" | "ask" | "code" | "on">("idle"), [permit, setPermit] = useState<"MAYOR" | "APODERADO" | "">(""), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  // Se consulta solo cuando el alumno abre esta sección, para no despertar la base en cada visita.
  const run = async (f: () => Promise<void>) => { setBusy(true); setMsg(""); try { await f(); } catch { setMsg("No se pudo completar. Revisa tu conexión e inténtalo otra vez."); } finally { setBusy(false); } };
  const show = (x: WaLink | null) => { setV(x); setStep(x?.number ? "on" : x && Date.now() - x.at < 18e5 ? "code" : "ask"); };
  const check = () => run(async () => { const x = await store!.waLink(); if (step === "code" && !x?.number) setMsg("Todavía no llega tu código. Envíalo por WhatsApp y vuelve a comprobar."); show(x); });
  useEffect(() => { if (step !== "code") return; const f = () => { if (!document.hidden) void store!.waLink().then((x) => { if (x?.number) show(x); }, () => {}); }; document.addEventListener("visibilitychange", f); return () => document.removeEventListener("visibilitychange", f); }, [step, store]);
  if (!hasBackend || !SITE.whatsapp) return <p>El bot todavía no está disponible aquí. Mientras tanto, resuelve tu práctica en <Link href="/diario" prefetch={false}>Diario</Link>.</p>;
  return <div className="card" style={{ maxWidth: 760 }}><h2 style={{ marginBottom: 10 }}>{step === "on" ? "Tu conexión" : "Conecta tu WhatsApp"}</h2>
    {step === "idle" && <><p>Se hace una sola vez. Si ya lo conectaste, pulsa el botón para abrir el bot.{SITE.whatsappTest && " Está en prueba: solo responde a los celulares autorizados."}</p><button className="go" disabled={busy} onClick={() => void check()}>Conectar WhatsApp</button></>}
    {step === "ask" && <form onSubmit={(e) => { e.preventDefault(); if (permit) void run(async () => show(await store!.waCreate(permit))); }}>
      <p>Guardaremos tu número y en qué ejercicio vas. Los mensajes pasan por Meta, la empresa de WhatsApp. No envíes datos personales al bot. <Link href="/privacidad" prefetch={false}>Más detalles</Link></p>
      <fieldset><legend>Elige una opción</legend>
        <label className="check"><input type="radio" name="wa" required checked={permit === "MAYOR"} onChange={() => setPermit("MAYOR")} /><span>Tengo 18 años o más y acepto.</span></label>
        <label className="check"><input type="radio" name="wa" checked={permit === "APODERADO"} onChange={() => setPermit("APODERADO")} /><span>Soy menor de 18 y mi madre, padre o tutor leyó este aviso y me dio permiso.</span></label></fieldset>
      <div className="row"><button className="go" disabled={busy}>Continuar</button><button type="button" onClick={() => setStep("idle")}>Ahora no</button></div></form>}
    {step === "code" && v && <><p>Envía este mensaje desde tu celular, sin cambiarlo: <b>vincular {v.code}</b>. Sirve 30 minutos. No compartas el código.</p>
      <div className="row"><a className="btn go" href={chat(`vincular ${v.code}`)} target="_blank" rel="noreferrer">Abrir WhatsApp</a><button disabled={busy} onClick={() => void check()}>Ya lo envié</button></div></>}
    {step === "on" && v && <><p><span className="okt">Conectado</span> al número que termina en {v.number!.slice(-3)}.</p>
      <div className="row"><a className="btn go" href={chat("empezar")} target="_blank" rel="noreferrer">Abrir el bot</a><button disabled={busy} onClick={() => void run(async () => { await store!.waRemove(); setV(null); setStep("idle"); setMsg("Desconectado. Borramos tu número."); })}>Desconectar</button></div></>}
    {msg && <p role="status" style={{ marginTop: 10 }}>{msg}</p>}</div>;
}
