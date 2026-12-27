"use client";
import { PageHead } from "@/components/page-head";
import { Guide } from "@/components/guide";
import { useState } from "react";
import { useSession } from "@/components/session";
import { ProfileForm } from "@/components/profile-form";
import { runningKey } from "@/components/exam";
import { hasBackend } from "@/lib/backend";
import { SITE } from "@/lib/site";
import { writeLocal } from "@/lib/store";
export default function Account() {
  const s = useSession(), [ask, setAsk] = useState(false), [msg, setMsg] = useState("");
  return <><PageHead at="/cuenta" title="Mi cuenta" lead={s.user!.email}><Guide id="cuenta" /></PageHead><div data-tour="perfil"><ProfileForm /></div>
    <h2 className="h">Tus datos en este equipo</h2><p>{s.syncedAt ? `Actualizado: ${new Date(s.syncedAt).toLocaleString("es-PE", { dateStyle: "medium", timeStyle: "short" })}. ` : ""}Si practicaste en otro equipo, trae aquí esos resultados.</p><button data-tour="actualizar" onClick={() => void s.refresh()}>Actualizar ahora</button>
    <h2 className="h">Sesión</h2>{s.pending > 0 && <p>Tienes simulacros sin guardar. Guárdalos antes de salir.</p>}<button data-tour="salir" onClick={() => void s.signOut().catch(() => setMsg("No se pudo cerrar la sesión. Revisa tu conexión."))}>Cerrar sesión</button>
    <h2 className="h">Borrar mis datos</h2><p>Se borran tu perfil, simulacros, plan, prácticas programadas, favoritas y notas. No se puede deshacer.{hasBackend && <> Tu correo y contraseña siguen registrados. Para eliminarlos también, escribe a {SITE.email}.</>}</p>
    {!ask ? <button onClick={() => setAsk(true)}>Borrar mis datos</button> : <div className="row" role="alert"><b>¿Borrar todo?</b><button onClick={async () => { const id = s.user!.id; try { await s.store!.wipe(); writeLocal(runningKey(id), null); writeLocal(`adm.${id}.porEnviar`, null); await s.signOut(); } catch { setMsg("No se pudo borrar. Revisa tu conexión."); } }}>Sí, borrar todo</button><button onClick={() => setAsk(false)}>Cancelar</button></div>}
    {msg && <p className="not" role="alert">{msg}</p>}</>;
}
