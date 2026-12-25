"use client";
import { useState } from "react";
import { useSession } from "./session";
import { CAREERS } from "@/lib/exams";
import type { Profile } from "@/lib/types";

export function ProfileForm() {
  const { profile, saveProfile } = useSession();
  const [p, set] = useState<Profile>(profile ?? { nombre: "", meta: "UNASAM", carrera: "Ingeniería Civil", beca: {} });
  const [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  return (
    <form style={{ display: "grid", gap: 14, maxWidth: 460 }} onSubmit={async (e) => {
      e.preventDefault(); setBusy(true); setMsg("");
      try { await saveProfile({ ...p, nombre: p.nombre.trim(), carrera: p.meta === "BECA18" ? null : p.carrera ?? "Ingeniería Civil", beca: profile?.beca ?? {} }); setMsg("Guardado."); }
      catch { setMsg("No se pudo guardar. Revisa tu conexión e inténtalo otra vez."); }
      setBusy(false);
    }}>
      <label>Nombre<input value={p.nombre} onChange={(e) => set({ ...p, nombre: e.target.value })} required pattern=".*\S.*" maxLength={80} autoComplete="given-name" /></label>
      <label>¿Para qué te preparas?<select value={p.meta} onChange={(e) => set({ ...p, meta: e.target.value as Profile["meta"] })}><option value="UNASAM">Ordinario de UNASAM</option><option value="BECA18">Beca 18</option><option value="AMBOS">Los dos</option></select></label>
      {p.meta !== "BECA18" && <label>Carrera a la que postulas<select value={p.carrera ?? "Ingeniería Civil"} onChange={(e) => set({ ...p, carrera: e.target.value })}>{Object.keys(CAREERS).map((c) => <option key={c}>{c}</option>)}</select></label>}
      <div className="row"><button className="go" disabled={busy}>Guardar</button><span role="status">{msg}</span></div>
    </form>
  );
}
