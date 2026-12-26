"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useSession } from "./session";
import { Access } from "./access";
import { ProfileForm } from "./profile-form";
import { Mark } from "./logo";
import { useAgenda } from "./use-agenda";
import { NewVersion } from "./new-version";
import { TourButton } from "./tour";
import { courseText } from "@/lib/daily";
import { hasBackend } from "@/lib/backend";
import { SITE } from "@/lib/site";

const I = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const ALL: [href: string, name: string, icon: React.ReactNode][] = [
  ["/", "Inicio", <path key="i" d="M3 11 12 4l9 7v9h-6v-6H9v6H3z" />],
  ["/simulador", "Practicar", <g key="p"><circle cx="7" cy="7" r="3.2" /><circle cx="17" cy="7" r="3.2" fill="currentColor" /><circle cx="7" cy="17" r="3.2" fill="currentColor" /><circle cx="17" cy="17" r="3.2" /></g>],
  ["/diario", "Diario", <g key="d"><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.5 2" /></g>],
  ["/whatsapp", "Bot de WhatsApp", <path key="w" d="M4 5h16v11H10l-5 4v-4H4zM8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01" />],
  ["/despega", "Despega: becas", <path key="b18" d="M21 3 3 10.5l6.5 3L13 20zM21 3 9.5 13.5" />],
  ["/plan", "Plan", <path key="l" d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4" />],
  ["/progreso", "Progreso", <path key="g" d="m3 18 6-8 4 4 8-10M3 21h18" />],
  ["/biblioteca", "Biblioteca", <path key="b" d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z" />],
  ["/asistente", "Asistente", <g key="a"><circle cx="12" cy="12" r="8.5" /><path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.6M12 16.6h.01" /></g>],
  ["/cuenta", "Mi cuenta", <g key="c"><circle cx="12" cy="8" r="4" /><path d="M4.5 20a7.5 7.5 0 0 1 15 0" /></g>],
];
/** En el celular, las cuatro más usadas quedan al alcance del pulgar. El resto está en Menú. */
const DOCK = ["/", "/simulador", "/diario", "/progreso"];
/** Se ven sin cuenta. Despega es abierto para que cualquiera pueda compartir una beca. */
const OPEN = ["/restablecer", "/privacidad", "/despega", "/probar"];

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname(), s = useSession(), { due } = useAgenda(), inside = s.status === "in" && s.profile, free = OPEN.includes(path);
  useEffect(() => { if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) void navigator.serviceWorker.register("/sw.js").catch(() => {}); }, []);
  // prefetch apagado: cada enlace precargado es una solicitud del millón mensual.
  const link = (h: string, t: string, icon?: React.ReactNode) => <Link key={h} href={h} prefetch={false} data-tour={h} aria-current={path === h ? "page" : undefined}>{icon && <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" {...I}>{icon}</svg>}{t}</Link>;
  const menu = useRef<HTMLDialogElement>(null), list = ALL.map(([h, t, i]) => link(h, t, i));
  let body = children;
  if (!free) {
    if (s.status === "loading") body = <p role="status">Cargando tu cuenta...</p>;
    else if (s.status === "error") body = <><h1>No pudimos cargar tu cuenta</h1><p style={{ marginTop: 12 }}>Revisa tu conexión a internet. Lo que ya guardaste no se pierde.</p><button className="go" onClick={() => void s.refresh()}>Intentar otra vez</button></>;
    else if (s.status === "out") body = <Access />;
    else if (!s.profile) body = <><h1>Cuéntanos a qué postulas</h1><p className="mut" style={{ marginTop: 10 }}>Con esto calculamos tu meta y tu plan. Puedes cambiarlo cuando quieras.</p><ProfileForm /></>;
  }
  return (
    <div className={inside && !s.focus ? "app" : ""}>
      <a className="skip" href="#contenido">Ir al contenido</a>
      {inside && !s.focus && <aside className="side"><Brand /><nav aria-label="Principal">{list}</nav><TourButton>Ver el recorrido</TourButton></aside>}
      {!s.focus && <header className="top"><div className="w"><Brand /></div></header>}
      <div>
      {!s.focus && <NewVersion />}
      {!hasBackend && !s.focus && <div className="note"><p className="w">Modo de prueba: todavía no hay servidor. Los datos se guardan solo en este navegador.</p></div>}
      {inside && s.offline && !s.focus && <div className="note"><p className="w" role="status">Sin conexión. Puedes practicar con los exámenes que ya guardaste; tus resultados se enviarán después.</p></div>}
      {inside && s.pending > 0 && !s.focus && <div className="note"><div className="w row"><span>{s.pending === 1 ? "Hay 1 simulacro" : `Hay ${s.pending} simulacros`} sin guardar en tu cuenta.</span><button onClick={() => void s.retry()}>Guardar ahora</button></div></div>}
      {inside && due.length > 0 && path !== "/diario" && path !== "/" && !s.focus && <div className="note"><div className="w row"><span role="status">Te llegó tu práctica de <b>{courseText(due[0])}</b>.</span><Link className="btn" href="/diario" prefetch={false}>Resolver</Link></div></div>}
      <main className="w" id="contenido" tabIndex={-1} style={{ outline: 0 }}>{body}</main>
      {!s.focus && <footer className="w mut sm">Preguntas: UNASAM, ordinarios de Área A de 2017-II a 2019-II y de 2024-II a 2026-II (claves propuestas, no oficiales), y PRONABEC, Beca 18, convocatorias 2023 a 2025 (clave oficial). Temas, dificultad y soluciones son una propuesta sin revisar por un docente. Este sitio no pertenece a UNASAM ni a PRONABEC. <Link href="/privacidad" prefetch={false}>Política de privacidad</Link>.</footer>}
      </div>
      {inside && !s.focus && <nav className="dock" aria-label="Accesos rápidos">{ALL.filter(([h]) => DOCK.includes(h)).map(([h, t, i]) => link(h, t, i))}
        <button type="button" aria-haspopup="dialog" className={DOCK.includes(path) ? "" : "cur"} onClick={() => menu.current?.showModal()}><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" {...I}><path d="M4 7h16M4 12h16M4 17h16" /></svg>Menú</button></nav>}
      {inside && !s.focus && <dialog ref={menu} className="sheet-menu" aria-label="Menú" onClick={(e) => { if (e.target === e.currentTarget || (e.target as HTMLElement).closest("a,.again")) menu.current?.close(); }}>
        <div><div className="row"><h2 style={{ marginRight: "auto" }}>Menú</h2><button type="button" onClick={() => menu.current?.close()}>Cerrar</button></div><nav aria-label="Todos los apartados">{list}</nav><TourButton className="again">Ver el recorrido</TourButton></div></dialog>}
    </div>
  );
}
function Brand() {
  return <Link className="brand" href="/" prefetch={false}><Mark size={42} /><span>{SITE.name}<small>{SITE.tagline}</small></span></Link>;
}
