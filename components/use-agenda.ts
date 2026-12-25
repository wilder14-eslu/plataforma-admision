"use client";
import { useEffect, useMemo, useState } from "react";
import { agenda } from "@/lib/daily";
import { useSession } from "./session";
/** Prácticas pendientes y próximas. Se revisa cada 20 segundos en el equipo: no hace consultas a la base. */
export function useAgenda() {
  const { tasks, history } = useSession(), [now, setNow] = useState(() => Date.now());
  useEffect(() => { const f = () => setNow(Date.now()), t = setInterval(f, 20000); document.addEventListener("visibilitychange", f); return () => { clearInterval(t); document.removeEventListener("visibilitychange", f); }; }, []);
  // Una práctica recién creada para "ya" debe llegar sin esperar al siguiente giro.
  return useMemo(() => agenda(tasks, history, Math.max(now, Date.now())), [tasks, history, now]);
}
