"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "./session";
import { DemoQuestion } from "./demo-question";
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
    <div className="auth">
      <div>
        <h1>Entrena con preguntas que ya salieron en el examen</h1>
        <DemoQuestion />
        <p style={{ marginTop: 22 }}><Link className="btn go" href="/probar" prefetch={false}>Probar 10 preguntas sin cuenta</Link></p>
        <p style={{ marginTop: 22 }}>¿Buscas cómo pagar tus estudios? <Link href="/despega" prefetch={false}>Mira las becas abiertas</Link>, sin crear cuenta.</p>
      </div>
      <div className="card">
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
    </div>
  );
}
