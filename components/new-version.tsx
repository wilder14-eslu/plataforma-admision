"use client";
import { useEffect, useState } from "react";

const WAIT = 5 * 6e4;
/** Una pestaña abierta desde ayer sigue con la versión de ayer. Al volver a ella, revisa si ya se publicó otra. */
export function NewVersion() {
  const [old, setOld] = useState(false);
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    // Los archivos de cada publicación llevan otro nombre: si la portada actual ya no usa los nuestros, hay una nueva.
    const mine = [...document.querySelectorAll('script[src*="/_next/static/"]')].map((s) => s.getAttribute("src")!), from = location.pathname;
    let last = 0;
    const look = async () => {
      if (document.hidden || Date.now() - last < WAIT) return;
      last = Date.now();
      try { const r = await fetch(from, { cache: "no-cache" }); if (!r.ok) return; const html = await r.text(); if (html.includes("/_next/static/") && mine.some((x) => !html.includes(x))) setOld(true); } catch { /* sin conexión: se revisa la próxima vez */ }
    };
    void look();
    document.addEventListener("visibilitychange", look); addEventListener("pageshow", look);
    return () => { document.removeEventListener("visibilitychange", look); removeEventListener("pageshow", look); };
  }, []);
  // La persona decide cuándo: recargar solo podría borrar algo que está escribiendo.
  return old ? <div className="note"><div className="w row"><span role="status">Hay una versión nueva de la página.</span><button onClick={() => location.reload()}>Actualizar</button></div></div> : null;
}
