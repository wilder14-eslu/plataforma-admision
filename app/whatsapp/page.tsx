"use client";
import { PageHead } from "@/components/page-head";
import Link from "next/link";
import { Guide } from "@/components/guide";
import { WhatsApp } from "@/components/whatsapp";

export default function WhatsAppPage() {
  return <>
    <PageHead at="/whatsapp" title="Bot de WhatsApp" lead="Resuelve tu práctica diaria en un chat: te envía la pregunta, corrige tu respuesta y te muestra la resolución."><Guide id="whatsapp" /></PageHead>
    <div data-tour="conectar"><WhatsApp /></div>
    <p data-tour="irdiario" style={{ marginTop: 20 }}>¿Todavía no programas ejercicios? <Link href="/diario" prefetch={false}>Elige curso, día y hora</Link></p>
  </>;
}
