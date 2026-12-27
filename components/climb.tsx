/** Las dos cumbres del Huascarán, con una ruta de respuestas marcadas que sube hasta la cima. */
export function Climb() {
  const route: [number, number, string, boolean][] = [[70, 214, "A", true], [176, 190, "C", true], [280, 196, "B", true], [384, 158, "D", true], [486, 122, "A", true], [590, 128, "E", false], [690, 78, "B", false], [782, 30, "C", false]];
  return <svg className="climb" viewBox="0 0 1000 260" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <path className="far" d="M-1200 260v-60l300-44 260 50 260-70 220 60 160 14 150-60l90 34 140-90 120 74 130-58 110 60 120-44 140 60l200-50 260 60 300-40 400 60v54z" />
    <path className="near" d="M-1200 260v-4l600-24 600 14 200-34l110 6 170-84 74 22L782 40l80 92 56-26 82 70l220 40 400-26 500 50v20z" />
    <path className="snow" d="m782 40-79 59 21 7 20-13 15 19 25-23 18 24 21-9 13 8 9-8z" />
    <path className="snow" d="m480 134-51 25 22 5 17-9 14 11 20-13 17 8 17-7-32-9z" />
    <polyline points={route.map(([x, y]) => `${x},${y}`).join(" ")} />
    {route.map(([x, y, l, on], i) => <g key={i} className={on ? "on" : i === route.length - 1 ? "top" : ""}><circle cx={x} cy={y} r="19" /><text x={x} y={y + 6.5} textAnchor="middle">{l}</text></g>)}
  </svg>;
}
