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
import { PageHead } from "./page-head";
import { ALL, I } from "./nav";
import { TourButton } from "./tour";
import { courseText } from "@/lib/daily";
import { hasBackend } from "@/lib/backend";
import { SITE } from "@/lib/site";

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
    else if (!s.profile) body = <><PageHead at="/cuenta" title="Cuéntanos a qué postulas" lead="Con esto calculamos tu meta y tu plan. Puedes cambiarlo cuando quieras." /><ProfileForm /></>;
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
