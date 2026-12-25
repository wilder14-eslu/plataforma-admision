"use client";
import Link from "next/link";
import { useState } from "react";
import { backend, hasBackend } from "@/lib/backend";
import { authError } from "@/lib/auth-errors";
export default function Reset() {
  const [msg, setMsg] = useState(""), [done, setDone] = useState(false), [busy, setBusy] = useState(false);
  if (done) return <><h1>Contraseña cambiada</h1><p>Ya puedes ingresar con la nueva.</p><Link className="btn go" href="/">Ingresar</Link></>;
  return <form style={{ display: "grid", gap: 14, maxWidth: 420 }} onSubmit={async (e) => {
    e.preventDefault(); if (!hasBackend) return setMsg("Esto funciona cuando la web tenga servidor.");
    const newPassword = String(new FormData(e.currentTarget).get("password")), token = new URLSearchParams(location.search).get("token") ?? "";
    if (!token) return setMsg("Abre esta página desde el enlace que llegó a tu correo.");
    setBusy(true);
    try { const { error } = await backend().auth.resetPassword({ token, newPassword }); if (error) setMsg(authError(error)); else setDone(true); } catch { setMsg("No hay conexión con el servidor. Inténtalo otra vez."); }
    setBusy(false);
  }}><h1>Elige una contraseña nueva</h1><label>Contraseña (10 caracteres o más)<input name="password" type="password" minLength={10} maxLength={128} required autoComplete="new-password" /></label>{msg && <p className="not" role="alert">{msg}</p>}<button className="go" disabled={busy}>Cambiar contraseña</button></form>;
}
