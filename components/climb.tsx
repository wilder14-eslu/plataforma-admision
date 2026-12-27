import { I } from "./nav";

const ROUTE: [number, number, string][] = [[70, 214, "A"], [176, 190, "C"], [280, 196, "B"], [384, 158, "D"], [486, 122, "A"], [590, 128, "E"], [690, 78, "B"], [782, 30, "C"]];
/** Las dos cumbres del Huascarán, con una ruta de respuestas marcadas que sube hasta la cima. `lit`: cuántas van marcadas. `icon`: dibujo del apartado en la cima. */
export function Climb({ lit = 5, icon }: { lit?: number; icon?: React.ReactNode }) {
  return <svg className="climb" viewBox="0 0 1000 260" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <path className="far" d="M-1200 260v-60l300-44 260 50 260-70 220 60 160 14 150-60l90 34 140-90 120 74 130-58 110 60 120-44 140 60l200-50 260 60 300-40 400 60v54z" />
    <path className="near" d="M-1200 260v-4l600-24 600 14 200-34l110 6 170-84 74 22L782 40l80 92 56-26 82 70l220 40 400-26 500 50v20z" />
    <path className="snow" d="m782 40-79 59 21 7 20-13 15 19 25-23 18 24 21-9 13 8 9-8z" />
    <path className="snow" d="m480 134-51 25 22 5 17-9 14 11 20-13 17 8 17-7-32-9z" />
    <polyline points={ROUTE.map(([x, y]) => `${x},${y}`).join(" ")} />
    {ROUTE.map(([x, y, l], i) => { const top = i === ROUTE.length - 1; return <g key={i} className={(i < lit ? "on" : "") + (top ? " top" : "")}><circle cx={x} cy={y} r={top && icon ? 27 : 19} />{top && icon ? <svg x={x - 16} y={y - 16} width="32" height="32" viewBox="0 0 24 24" {...I}>{icon}</svg> : <text x={x} y={y + 6.5} textAnchor="middle">{l}</text>}</g>; })}
  </svg>;
}
