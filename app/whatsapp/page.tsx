"use client";
import Link from "next/link";
import { Guide } from "@/components/guide";
import { WhatsApp } from "@/components/whatsapp";

export default function WhatsAppPage() {
  return <>
    <h1>Bot de WhatsApp</h1>
    <p className="mut" style={{ marginTop: 8, maxWidth: "62ch" }}>Resuelve tu práctica diaria en un chat. El bot te envía la pregunta, corrige tu respuesta y te muestra la resolución.</p>
    <Guide id="whatsapp" />
    <div data-tour="conectar"><WhatsApp /></div>
    <p data-tour="irdiario" style={{ marginTop: 20 }}>¿Todavía no programas ejercicios? <Link href="/diario" prefetch={false}>Elige curso, día y hora</Link></p>
  </>;
}
