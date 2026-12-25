"use client";
import Link from "next/link";
import { useState } from "react";
import type { Permit } from "@/lib/tutor";
/** Aviso y permiso antes de la primera consulta a la IA. */
export function TutorPermit({ onAccept, onCancel }: { onAccept: (p: Permit) => void; onCancel: () => void }) {
  const [p, setP] = useState<Permit | "">("");
  return <form className="msg" onSubmit={(e) => { e.preventDefault(); if (p) onAccept(p); }}>
    <p><b>Antes de usar el tutor con IA</b></p>
    <p>Tu pregunta se enviará a un modelo de Amazon Web Services para redactar la respuesta. No escribas tu nombre, DNI, celular ni dirección. La IA puede equivocarse: compara con la resolución o con tu profesor.</p>
    <fieldset><legend>Elige una opción</legend>
      <label className="check"><input type="radio" name="permiso" required checked={p === "MAYOR"} onChange={() => setP("MAYOR")} /><span>Tengo 18 años o más y acepto.</span></label>
      <label className="check"><input type="radio" name="permiso" checked={p === "APODERADO"} onChange={() => setP("APODERADO")} /><span>Soy menor de 18 y mi madre, padre o tutor leyó este aviso y me dio permiso.</span></label>
    </fieldset>
    <div className="row"><button className="go">Continuar</button><button type="button" onClick={onCancel}>Ahora no</button></div>
    <p className="sm" style={{ marginTop: 10 }}><Link href="/privacidad" prefetch={false}>Qué pasa con mis datos</Link></p>
  </form>;
}
