"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "./session";
import { DemoQuestion } from "./demo-question";
import { CareerGoal } from "./career-goal";
import { Climb } from "./climb";
import { backend, hasBackend, wake } from "@/lib/backend";
import { authError } from "@/lib/auth-errors";

type View = "in" | "up" | "forgot";
export function Access() {
  const { refresh, enterLocal } = useSession();
  const [view, setView] = useState<View>("in"), [busy, setBusy] = useState(false), [error, setError] = useState(""), [sent, setSent] = useState<{ email: string; reset: boolean } | null>(null);
  const [show, setShow] = useState(false), [confirmed, setConfirmed] = useState(false);
  // Se llega aquí desde el enlace del correo. Si el enlace venció, la dirección trae "error".
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    if (q.has("error")) setError("El enlace venció o ya se usó. Ingresa y te enviaremos otro."); else if (q.has("confirmado")) setConfirmed(true);
    if (q.has("crear")) setView("up");
  }, []);
  const go = (v: View) => { setView(v); setError(""); setSent(null); };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget), email = String(f.get("email")).trim(), password = String(f.get("password") ?? "");
    if (!hasBackend) return enterLocal(email);
    setBusy(true); setError("");
    try {
      const auth = backend().auth;
      if (view === "forgot") {
        const { error } = await auth.requestPasswordReset({ email, redirectTo: location.origin + "/restablecer" });
        if (error) setError(authError(error)); else setSent({ email, reset: true });
      } else if (view === "up") {
        const { data, error } = await auth.signUp.email({ email, password, callbackURL: location.origin + "/?confirmado=1" });
        if (error) setError(authError(error)); else if (data?.session) await refresh(data.user ? { id: data.user.id, email: data.user.email ?? email } : undefined); else setSent({ email, reset: false });
      } else {
        const { data, error } = await auth.signIn.email({ email, password });
        if (error) setError(authError(error)); else await refresh(data?.user ? { id: data.user.id, email: data.user.email ?? email } : undefined);
      }
    } catch { setError("No hay conexión con el servidor. Revisa tu internet e inténtalo otra vez."); }
    setBusy(false);
  }

  return (
    <><div className="hero"><Climb /><div className="auth">
      <div>
        <h1>Prepárate gratis para la UNASAM y Beca 18</h1>
        <p className="lead">Practica con preguntas que ya salieron en el examen, entiende cada solución y mira cuánto te falta para tu carrera.</p>
        <div className="row"><Link className="btn go" href="/probar" prefetch={false}>Probar 10 preguntas sin cuenta</Link><button type="button" onClick={() => { go("up"); document.getElementById("cuenta")?.scrollIntoView({ block: "center" }); }}>Crear mi cuenta</button></div>
        <p className="proof"><b>1003</b> preguntas de <b>13</b> exámenes, con solución paso a paso</p>
      </div>
      <div className="card" id="cuenta">
        {sent ? <div role="status">
          <h2>Revisa tu correo</h2>
          <p style={{ marginTop: 10 }}>{sent.reset ? "Si hay una cuenta con ese correo, te llegará un enlace para cambiar la contraseña:" : "Enviamos un enlace para confirmar tu cuenta a:"} <b>{sent.email}</b></p>
          <p className="sm">Puede tardar unos minutos. Si no aparece, mira en spam. {sent.reset ? "" : "Después de abrirlo, ingresa con tu correo y contraseña."}</p>
          <button className="go" onClick={() => go("in")}>Ir a ingresar</button>
        </div> : <form onSubmit={submit} onFocus={wake}>
          <h2>{view === "in" ? "Ingresa a tu cuenta" : view === "up" ? "Crea tu cuenta" : "Recupera tu contraseña"}</h2>
          {confirmed && view === "in" && <p className="okt" role="status" style={{ margin: 0 }}>Correo confirmado. Ya puedes ingresar.</p>}
          <label>Correo<input name="email" type="email" required autoComplete="email" inputMode="email" /></label>
          {view !== "forgot" && hasBackend && <label>Contraseña{view === "up" && " (10 caracteres o más)"}<input name="password" type={show ? "text" : "password"} required minLength={view === "up" ? 10 : 1} maxLength={128} autoComplete={view === "up" ? "new-password" : "current-password"} /></label>}
          {view !== "forgot" && hasBackend && <label className="check"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />Mostrar contraseña</label>}
          {view === "up" && <label className="check"><input type="checkbox" name="consent" required /><span>Tengo 14 años o más y acepto que se guarden mis datos según la <Link href="/privacidad" target="_blank" prefetch={false}>política de privacidad</Link>.</span></label>}
          {!hasBackend && <p className="sm mut" style={{ margin: 0 }}>En el modo de prueba basta un correo. No se envía a ningún lado.</p>}
          {error && <p className="not" role="alert" style={{ margin: 0 }}>{error}</p>}
          <button className="go" disabled={busy}>{busy ? (view === "in" ? "Cargando tus datos..." : "Un momento...") : view === "in" ? "Ingresar" : view === "up" ? "Crear cuenta" : "Enviar enlace"}</button>
          <div className="row">
            {view === "in" ? <><button type="button" className="link" onClick={() => go("up")}>Crear una cuenta</button>{hasBackend && <button type="button" className="link" onClick={() => go("forgot")}>Olvidé mi contraseña</button>}</>
              : <button type="button" className="link" onClick={() => go("in")}>Ya tengo cuenta</button>}
          </div>
          {view === "up" && <p className="sm mut" style={{ margin: 0 }}>Si tienes menos de 14 años, la cuenta debe crearla tu madre, padre o tutor. No pedimos DNI ni dirección.</p>}
        </form>}
      </div>
    </div></div>
    <CareerGoal />
    <section className="pitch"><div><h2>Esta ya salió. ¿La resuelves?</h2><DemoQuestion /></div>
      <div><h2>Lo que tendrás para prepararte</h2><dl>
        <div><dt>Simulacros con el tiempo real</dt><dd>Exámenes completos o de 10 preguntas, cuando tengas un rato libre.</dd></div>
        <div><dt>Un plan según tus errores</dt><dd>Eliges tus días y el plan reparte los cursos.</dd></div>
        <div><dt>Práctica sin internet</dt><dd>Guardas los exámenes con wifi y los resuelves después sin datos.</dd></div>
        <div><dt>Becas con fechas y requisitos</dt><dd><Link href="/despega" prefetch={false}>Mira las becas</Link> sin crear cuenta.</dd></div>
      </dl></div></section>
    <section className="who"><p><b>Es gratis y no pide tarjeta.</b> La creó Wilder Espinoza Luna, estudiante de Estadística de San Marcos, para quienes postulan desde Áncash.</p></section></>
  );
}
