"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PAGES, type GuideId } from "@/lib/guide";
import { readLocal, writeLocal } from "@/lib/store";
import { useSession } from "./session";
import { Walk, find } from "./tour";

/** Indicaciones del apartado, señaladas sobre la página. Salen solas la primera vez; después queda un botón para repetirlas. */
export function Guide({ id }: { id: GuideId }) {
  const key = `adm.${useSession().user?.id ?? "invitado"}.guias`, [ready, setReady] = useState(false), [open, setOpen] = useState(false);
  const stages = useMemo(() => [{ name: "", stops: PAGES[id] }], [id]), close = useCallback(() => setOpen(false), []);
  // Algunas partes tardan en cargar: espera a que aparezcan antes de señalarlas.
  useEffect(() => {
    const t = setInterval(() => {
      if (!PAGES[id].some((s) => find(s.at)) || document.querySelector("dialog[open]")) return;
      clearInterval(t); setReady(true); const seen = readLocal<string[]>(key, []);
      if (!seen.includes(id)) { writeLocal(key, [...seen, id]); setOpen(true); }
    }, 250);
    return () => clearInterval(t);
  }, [id, key]);
  return <>{ready && <p className="how"><button type="button" className="link" onClick={() => setOpen(true)}>¿Cómo funciona?</button></p>}{open && <Walk stages={stages} done="Entendido" onClose={close} />}</>;
}
