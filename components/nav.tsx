/** Apartados de la app, en el orden del menú, con su icono. */
export const I = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
export const ALL: [href: string, name: string, icon: React.ReactNode][] = [
  ["/", "Inicio", <path key="i" d="M3 11 12 4l9 7v9h-6v-6H9v6H3z" />],
  ["/simulador", "Practicar", <g key="p"><circle cx="7" cy="7" r="3.2" /><circle cx="17" cy="7" r="3.2" fill="currentColor" /><circle cx="7" cy="17" r="3.2" fill="currentColor" /><circle cx="17" cy="17" r="3.2" /></g>],
  ["/diario", "Diario", <g key="d"><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.5 2" /></g>],
  ["/whatsapp", "Bot de WhatsApp", <path key="w" d="M4 5h16v11H10l-5 4v-4H4zM8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01" />],
  ["/despega", "Despega: becas", <path key="b18" d="M21 3 3 10.5l6.5 3L13 20zM21 3 9.5 13.5" />],
  ["/plan", "Plan", <path key="l" d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4" />],
  ["/progreso", "Progreso", <path key="g" d="m3 18 6-8 4 4 8-10M3 21h18" />],
  ["/biblioteca", "Biblioteca", <path key="b" d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z" />],
  ["/asistente", "Asistente", <g key="a"><circle cx="12" cy="12" r="8.5" /><path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.6M12 16.6h.01" /></g>],
  ["/cuenta", "Mi cuenta", <g key="c"><circle cx="12" cy="8" r="4" /><path d="M4.5 20a7.5 7.5 0 0 1 15 0" /></g>],
];
