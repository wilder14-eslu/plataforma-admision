"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { TOUR, type Stage } from "@/lib/guide";
import { readLocal, writeLocal } from "@/lib/store";

const FLAG = "adm.verRecorrido", EVENT = "cumbre:recorrido";
/** Abre el recorrido desde cualquier apartado. Lleva a Inicio, porque ahí están las partes que señala. */
export function TourButton({ children, className }: { children: React.ReactNode; className?: string }) {
  const router = useRouter();
  return <button type="button" className={className} onClick={() => { writeLocal(FLAG, true); router.push("/"); dispatchEvent(new Event(EVENT)); }}>{children}</button>;
}

/** Primera parte visible de la lista: en celular y en computadora no se muestran las mismas. */
const all = (names: string[]) => names.flatMap((n) => [...document.querySelectorAll<HTMLElement>(`[data-tour="${n}"]`)]);
export const find = (names: string[]) => all(names).find((e) => e.getBoundingClientRect().width > 0) ?? null;
const sheet = () => document.querySelector<HTMLDialogElement>(".sheet-menu");

type Place = { x: number; y: number; w: number; h: number; top: number; left: number; arrow: string | null };
const GAP = 44, M = 12;
/** Zona que se resalta. Si la parte es muy alta, solo sus primeros elementos: el cuadro acompaña a la página, no la tapa. */
function spot(e: HTMLElement): DOMRect {
  const full = e.getBoundingClientRect(), cap = innerHeight * 0.4, join = (a: DOMRect, b: DOMRect) => { const x = Math.min(a.left, b.left), y = Math.min(a.top, b.top); return new DOMRect(x, y, Math.max(a.right, b.right) - x, Math.max(a.bottom, b.bottom) - y); };
  for (let k: Element = e, r = full; r.height > cap; ) {
    const kids = [...k.children].filter((c) => c.getBoundingClientRect().height > 0); let b: DOMRect | null = null;
    for (const c of kids) { const u: DOMRect = b ? join(b, c.getBoundingClientRect()) : c.getBoundingClientRect(); if (u.height > cap) break; b = u; }
    if (b) return b.height < 32 ? new DOMRect(full.left, full.top, full.width, cap) : b;
    if (!kids.length) return new DOMRect(full.left, full.top, full.width, cap);
    k = kids[0]; r = k.getBoundingClientRect();
  }
  return full;
}
/** Ubica la tarjeta al lado del punto señalado sin taparlo y traza la flecha entre los dos. */
function layout(r: DOMRect, W: number, H: number): Place {
  const vw = innerWidth, vh = innerHeight, p = 6, x = Math.max(4, r.left - p), y = Math.max(4, r.top - p), w = Math.min(vw - 4, r.right + p) - x;
  let h = Math.min(vh - 4, r.bottom + p) - y;
  const mid = (a: number, size: number, max: number) => Math.min(max - size - M, Math.max(M, a - size / 2)), cx = x + w / 2, cy = y + h / 2;
  // Punta de flecha en (bx, by), llegando desde (ax, ay) con una curva suave.
  const draw = (ax: number, ay: number, bx: number, by: number) => {
    const dx = bx - ax, dy = by - ay, up = Math.abs(dy) > Math.abs(dx), k = 9, s = up ? Math.sign(dy) : Math.sign(dx);
    const c = up ? `${ax} ${ay + dy * 0.6} ${bx} ${by - dy * 0.6}` : `${ax + dx * 0.6} ${ay} ${bx - dx * 0.6} ${by}`;
    return `M${ax} ${ay}C${c} ${bx} ${by}` + (up ? `M${bx - k} ${by - s * k}L${bx} ${by}L${bx + k} ${by - s * k}` : `M${bx - s * k} ${by - k}L${bx} ${by}L${bx - s * k} ${by + k}`);
  };
  if (w < vw * 0.45) for (const left of [x + w + GAP, x - GAP - W]) if (left >= M && left + W <= vw - M) {
    const top = mid(cy, H, vh), ay = Math.min(top + H - 24, Math.max(top + 24, cy)), side = left > x;
    return { x, y, w, h, top, left, arrow: side ? draw(left - 5, ay, x + w + 7, cy) : draw(left + W + 5, ay, x - 7, cy) };
  }
  const left = mid(cx, W, vw), bx = Math.min(x + w - 16, Math.max(x + 16, cx)), ax = Math.min(left + W - 40, Math.max(left + 40, bx));
  if (y + h + GAP + H <= vh - M) return { x, y, w, h, left, top: y + h + GAP, arrow: draw(ax, y + h + GAP - 5, bx, y + h + 7) };
  if (y - GAP - H >= M) return { x, y, w, h, left, top: y - GAP - H, arrow: draw(ax, y - GAP + 5, bx, y - 7) };
  // Pantalla muy baja: se señala solo la parte de arriba.
  h = Math.max(40, vh - M - H - GAP - y); return { x, y, w, h, left, top: vh - H - M, arrow: h > 40 ? draw(ax, vh - H - M - 5, bx, y + h + 7) : null };
}

/** Muestra las indicaciones señaladas sobre la página. Se abre cuando la página ya está dibujada y omite lo que no exista en ella. */
export function Walk({ stages, intro, done, onClose }: { stages: Stage[]; intro?: string; done: string; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null), card = useRef<HTMLDivElement>(null), go = useRef<HTMLButtonElement>(null);
  const [list] = useState(() => stages.map((g) => ({ ...g, stops: g.stops.filter((s) => all(s.at).length) })).filter((g) => g.stops.length));
  const [pos, setPos] = useState<[number, number] | null>(intro === undefined ? [0, 0] : null), [at, setAt] = useState<Place | null>(null);
  const [stage, i] = pos ?? [0, 0], stops = list[stage]?.stops ?? [], stop = pos ? stops[i] : undefined;

  const close = useCallback(() => { document.documentElement.classList.remove("touring"); if (sheet()?.open) sheet()!.close(); box.current?.close(); scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }); onClose(); }, [onClose]);
  // Si cambia de apartado con el recorrido abierto, no debe quedar nada a medias.
  useLayoutEffect(() => { if (!box.current?.open) box.current?.showModal(); return () => { document.documentElement.classList.remove("touring"); if (sheet()?.open) sheet()!.close(); }; }, []);
  const place = useCallback(() => { const e = stop && find(stop.at), c = card.current; setAt(e && c ? layout(spot(e), c.offsetWidth, c.offsetHeight) : null); }, [stop]);
  useLayoutEffect(() => {
    if (!stop) return;
    // Espacio extra al final, para que lo último de la página o del Menú también pueda subir.
    document.documentElement.classList.add("touring");
    // En el celular varios apartados están dentro del Menú: se abre para señalarlos y el recorrido vuelve a quedar encima.
    let e = find(stop.at); const menu = sheet();
    if (!e && menu && !menu.open) { menu.showModal(); box.current?.close(); box.current?.showModal(); e = find(stop.at); }
    else if (e && menu?.open && !menu.contains(e)) { menu.close(); e = find(stop.at); }
    if (e && !e.closest(".dock,.side")) {
      // La página se mueve solo si hace falta para que quepan la zona y el cuadro.
      const r = spot(e), room = (card.current?.offsetHeight ?? 220) + GAP + M;
      const dock = document.querySelector(".dock")?.getBoundingClientRect(), floor = (dock?.height ? dock.top : innerHeight) - M;
      if (r.top < M || r.bottom > floor || (r.bottom + room > innerHeight && r.top < room)) {
        e.scrollIntoView({ block: "start", behavior: "instant" as ScrollBehavior });
        const free = innerHeight - spot(e).height - room; if (free > 40 && !menu?.open) scrollBy({ top: -Math.min(90, free / 2), behavior: "instant" as ScrollBehavior });
      }
    }
    place(); go.current?.focus({ preventScroll: true });
    addEventListener("resize", place); addEventListener("scroll", place, { passive: true, capture: true });
    return () => { removeEventListener("resize", place); removeEventListener("scroll", place, { capture: true }); };
  }, [stop, place]);

  const end = i === stops.length - 1, last = end && stage === list.length - 1, many = list.length > 1;
  const next = () => (last ? close() : setPos(end ? [stage + 1, 0] : [stage, i + 1])), back = () => setPos(i ? [stage, i - 1] : [stage - 1, list[stage - 1].stops.length - 1]);
  // Se dibuja en la raíz de la página: así ningún encabezado o caja que lo contenga puede recortarlo.
  return createPortal(<dialog ref={box} className={"tour" + (stop && at ? "" : " mid")} onClick={(e) => { if (!many && e.target === e.currentTarget) close(); }} aria-labelledby="recorrido" onCancel={(e) => { e.preventDefault(); close(); }}>
    {stop && at && <><i className="hole" style={{ left: at.x, top: at.y, width: at.w, height: at.h }} />{at.arrow && <svg className="arrow" aria-hidden="true" key={at.arrow}><path d={at.arrow} /></svg>}</>}
    <div ref={card} className="tip" style={stop && at ? { top: at.top, left: at.left } : undefined}>
      {stop ? <><p className="count"><span aria-hidden="true">{stops.map((x, k) => <i key={x.title} className={k <= i ? "on" : ""} />)}</span>{many ? `Etapa ${stage + 1} de ${list.length}: ${list[stage].name.toLowerCase()}` : <span className="vh">Paso {i + 1} de {stops.length}</span>}</p><h2 id="recorrido">{stop.title}</h2>
        {"text" in stop ? <p>{stop.text}</p> : <><p><b>Qué encuentras:</b> {stop.find}</p><p><b>Para qué sirve:</b> {stop.use}</p></>}
        <div className="row">{(many || !last) && <button type="button" onClick={close}>{!many ? done : end ? "Terminar" : "Saltar"}</button>}<span style={{ flex: 1 }} />{(stage > 0 || i > 0) && <button type="button" className="back" aria-label="Atrás" onClick={back}>‹</button>}<button type="button" ref={go} className="go" onClick={next}>{last ? done : end ? `Etapa ${stage + 2}` : "Siguiente"}</button></div></>
      : <><h2 id="recorrido">{intro}</h2><p>Tu camino a la universidad empieza aquí. Mira en {list.length} etapas cortas cómo Cumbre te ayuda a prepararte.</p>
        <div className="row"><button type="button" className="go" autoFocus onClick={() => setPos([0, 0])}>Ver el recorrido</button><button type="button" onClick={close}>Empezar sin verlo</button></div><p className="mut sm">Para verlo otra vez, búscalo en el menú.</p></>}
    </div>
  </dialog>, document.body);
}

/** Recorrido de Inicio. La bienvenida sale sola una vez y se puede saltar; después se abre cuando el alumno lo pide. */
export function Tour({ user, name, fresh }: { user: string; name: string; fresh: boolean }) {
  const key = `adm.${user}.recorrido`, [open, setOpen] = useState<"hola" | "pasos" | null>(null);
  useEffect(() => {
    if (readLocal(FLAG, false)) setOpen("pasos"); else if (fresh && !readLocal(key, false)) setOpen("hola");
    const f = () => setOpen("pasos"); addEventListener(EVENT, f); return () => removeEventListener(EVENT, f);
    // Solo al entrar a Inicio: terminar un simulacro no debe volver a abrirlo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => { if (open) { writeLocal(FLAG, null); writeLocal(key, true); } }, [open, key]);
  const close = useCallback(() => setOpen(null), []);
  return open && <Walk stages={TOUR} intro={open === "hola" ? `Te damos la bienvenida, ${name}` : undefined} done="Empezar" onClose={close} />;
}

export type Step = { name: string; text: string; done: boolean; action?: React.ReactNode };
/** Primeros pasos: se marcan solos con lo que el alumno ya hizo. Desaparecen al completarlos o al ocultarlos. */
export function FirstSteps({ user, steps }: { user: string; steps: Step[] }) {
  const key = `adm.${user}.pasos`, [hidden, setHidden] = useState(() => readLocal(key, false)), done = steps.filter((s) => s.done).length, now = steps.findIndex((s) => !s.done);
  if (hidden || now < 0) return null;
  return <section className="steps" data-tour="pasos" aria-labelledby="pasos">
    <div className="row"><h2 id="pasos">Tus primeros pasos</h2><span className="mut">{done} de {steps.length}</span></div>
    <progress max={steps.length} value={done} aria-label={`${done} de ${steps.length} pasos completos`} />
    <ol>{steps.map((s, i) => <li key={s.name} className={s.done ? "done" : i === now ? "now" : ""} aria-current={i === now ? "step" : undefined}><i aria-hidden="true">{s.done ? "✓" : i + 1}</i><div><b>{s.name}</b>{s.done && <span className="vh"> (completo)</span>}{i === now && <><p>{s.text}</p>{s.action}</>}</div></li>)}</ol>
    <div className="row"><TourButton>Ver el recorrido</TourButton><button type="button" onClick={() => { writeLocal(key, true); setHidden(true); }}>Ocultar</button></div>
  </section>;
}
