/**
 * Becas del apartado Despega. REVÍSALAS CADA SEMANA en su web oficial.
 * Si todo sigue igual, cambia solo `checked`. Pasados 30 días sin revisar, la web deja de mostrar sus fechas.
 * No agregues una beca sin una fuente oficial: una fecha equivocada le puede costar la beca a alguien.
 */
export type Grade = "1" | "2" | "3" | "4" | "5" | "2026" | "2025" | "2024" | "2023" | "antes";
export type YesNo = "si" | "no" | "nose";
export type Me = { age: number; grade: Grade; school: "publico" | "coar" | "privado"; top: YesNo; poor: YesNo; teacher: YesNo; pre: YesNo };
type Fit = { can: boolean; why: string[] };

export type Beca = {
  id: string; name: string; org: string; pitch: string;
  /** Fechas en formato AAAA-MM-DD, hora de Perú. Sin fechas: la convocatoria todavía no se anuncia. */
  opens?: string; closes?: string; dates: string[];
  who: string[]; covers: string[]; steps: string[]; note?: string;
  url: string; source: string; checked: string;
  fit(m: Me): Fit;
};

const left = (g: Grade) => ["5", "2026", "2025", "2024"].includes(g);
const SCHOOL = ["1", "2", "3", "4"];
const collect = (bad: (string | false)[], check: (string | false)[]): Fit => {
  const no = bad.filter((x): x is string => Boolean(x));
  return no.length ? { can: false, why: no } : { can: true, why: check.filter((x): x is string => Boolean(x)) };
};

export const BECAS: Beca[] = [
  {
    id: "bcp", name: "Becas BCP 2027", org: "Banco de Crédito del Perú", pitch: "Carrera universitaria completa en una universidad privada aliada.",
    closes: "2027-01-10",
    dates: ["Postulación: hasta el 10 de enero de 2027", "Revisión de requisitos: 11 al 24 de enero", "Prueba psicométrica: 25 de enero al 7 de febrero", "Entrevistas: 8 al 28 de febrero"],
    who: ["Terminaste el colegio en 2024, 2025 o 2026.", "Estuviste en el tercio superior en 3.°, 4.° y 5.° (medio superior si vienes de un COAR).", "Tienes necesidad económica y puedes sustentarla.", "Es tu primera carrera.", "Ya aprobaste la admisión en una universidad y carrera aliadas, por una modalidad permitida."],
    covers: ["Matrícula y pensiones por 11 ciclos", "Trámites de grado y título", "Inglés necesario para titularte", "Laptop y acompañamiento", "Apoyo mensual para vivir, si te corresponde"],
    steps: ["Revisa en las bases si tu carrera y tu modalidad de admisión están permitidas.", "Reúne DNI, certificado de tercio superior, sustento económico y constancia de la universidad.", "Si eres menor de edad, pide la autorización firmada por tus padres.", "Postula en la web oficial. No lo dejes para el último día."],
    note: "Si vives en Áncash: la UTP figura entre las universidades aliadas con sede en la región.",
    url: "https://www.viabcp.com/becasbcp", source: "Bases Becas BCP 2027", checked: "2026-12-26",
    fit: (m) => collect([
      SCHOOL.includes(m.grade) && "Es para quienes ya terminan el colegio. Cuida tus notas desde 3.°, porque las tres últimas cuentan.",
      !SCHOOL.includes(m.grade) && !left(m.grade) && "Pide haber terminado el colegio en 2024, 2025 o 2026.",
      !SCHOOL.includes(m.grade) && m.top === "no" && (m.school === "coar" ? "Pide estar en el medio superior de tu COAR." : "Pide tercio superior en 3.°, 4.° y 5.°."),
    ], [
      "Debes haber aprobado la admisión en una universidad aliada.", "Tienes que sustentar tu necesidad económica.",
      m.top === "nose" && "Pregunta en tu colegio si estuviste en el tercio superior en 3.°, 4.° y 5.°.",
    ]),
  },
  {
    id: "beca18", name: "Beca 18-2027", org: "Pronabec, Ministerio de Educación", pitch: "La beca integral del Estado para universidad o instituto.",
    opens: "2027-01-07", closes: "2027-02-25",
    dates: ["Postulación: 7 de enero al 25 de febrero de 2027", "Subsanación: 15 de febrero al 8 de marzo", "Seleccionados: 22 de marzo", "Aceptación de la beca: 23 al 29 de marzo"],
    who: ["Rendiste el examen nacional de noviembre y estás en la lista de preseleccionados.", "Ingresaste a una institución, sede y carrera elegibles para empezar en 2027.", "Modalidad Ordinaria: estás en 5.° o egresaste entre 2023 y 2026.", "Modalidad Ordinaria: tercio superior y menos de 22 años al publicarse las bases (octubre de 2026).", "Modalidad Ordinaria: tu hogar tiene clasificación vigente de pobreza o pobreza extrema."],
    covers: ["Examen de admisión en instituciones públicas", "Matrícula, pensiones y título", "Nivelación académica", "Alimentación, alojamiento y movilidad, según la modalidad", "Materiales y laptop, según la modalidad"],
    steps: ["Busca tu nombre en la lista oficial de preseleccionados.", "Asegura tu ingreso a una institución elegible.", "Revisa que la clasificación socioeconómica de tu hogar siga vigente.", "Postula en el módulo de Pronabec desde el 7 de enero."],
    note: "Hay otras modalidades con requisitos propios: Huallaga, Vraem, Protección, Repared, Comunidades Nativas Amazónicas, Pueblo Afroperuano, Educación Intercultural Bilingüe y Fuerzas Armadas. Si alguna es tu caso, revísala aunque aquí te salga que no.",
    url: "https://www.pronabec.gob.pe/beca-18/", source: "Pronabec, página de Beca 18", checked: "2026-12-26",
    fit: (m) => collect([
      SCHOOL.includes(m.grade) && "Es para 5.° de secundaria y egresados. Puedes ir practicando su examen aquí.",
      m.grade === "antes" && "La modalidad Ordinaria pide haber egresado entre 2023 y 2026.",
      !SCHOOL.includes(m.grade) && m.pre === "no" && "En esta convocatoria solo siguen los preseleccionados. La inscripción anterior fue en octubre: prepárate para la siguiente.",
      !SCHOOL.includes(m.grade) && m.age >= 23 && "La modalidad Ordinaria pide menos de 22 años al publicarse las bases.",
      !SCHOOL.includes(m.grade) && m.top === "no" && "La modalidad Ordinaria pide tercio superior.",
      !SCHOOL.includes(m.grade) && m.poor === "no" && "La modalidad Ordinaria pide clasificación de pobreza o pobreza extrema.",
    ], [
      "Debes haber ingresado a una institución elegible.",
      m.pre === "nose" && "Busca tu nombre en la lista oficial de preseleccionados.",
      m.age === 22 && "Confirma que tenías menos de 22 años en octubre de 2026.",
      m.top === "nose" && "Pregunta en tu colegio si estuviste en el tercio superior.",
      m.poor === "nose" && "Consulta la clasificación de tu hogar en tu municipalidad o en el Midis (SISFOH).",
    ]),
  },
  {
    id: "tec", name: "Beca Tec", org: "Pronabec, Ministerio de Educación", pitch: "Carrera técnica completa. En 2025 no pidió pobreza ni tercio superior.",
    dates: ["La convocatoria 2027 no tiene fechas. Pronabec la menciona entre sus concursos del año.", "La de 2025 fue del 21 de julio al 15 de setiembre."],
    who: ["Tienes entre 17 y 39 años.", "Terminaste la secundaria.", "Ingresaste a un instituto y carrera elegibles."],
    covers: ["Matrícula y pensiones", "Movilidad y alimentación", "Materiales de estudio"],
    steps: ["Elige un instituto y una carrera técnica que te interesen.", "Revisa la página oficial una vez al mes desde mayo.", "Cuando salgan las bases, confirma que tu instituto sea elegible."],
    note: "Los requisitos son los de 2025 y pueden cambiar en 2027.",
    url: "https://www.pronabec.gob.pe/beca-tec/", source: "Pronabec, notas de Beca Tec 2025", checked: "2026-12-26",
    fit: (m) => collect([
      SCHOOL.includes(m.grade) && "Pide haber terminado la secundaria.",
      !SCHOOL.includes(m.grade) && (m.age < 16 || m.age > 39) && "Pide tener entre 17 y 39 años.",
    ], ["Falta que Pronabec anuncie la fecha.", "Tendrás que haber ingresado a un instituto elegible.", m.age === 16 && "Debes tener 17 años cuando se publiquen las bases."]),
  },
  {
    id: "docentes", name: "Beca Hijos de Docentes", org: "Pronabec, Ministerio de Educación", pitch: "Carrera completa para hijos de docentes nombrados.",
    dates: ["La convocatoria 2027 no tiene fechas. Pronabec la menciona entre sus concursos del año.", "La de 2025 publicó sus bases el 23 de mayo y cerró el 16 de junio."],
    who: ["Tu mamá o tu papá es docente de la Carrera Pública Magisterial.", "Terminaste la secundaria.", "Menos de 22 años si recién egresas del colegio, o menos de 29 si ya estudias una carrera."],
    covers: ["Costos académicos de la carrera", "Costos de vida, según las bases"],
    steps: ["Pregunta en casa si tu mamá o tu papá está en la Carrera Pública Magisterial.", "Guarda tus certificados de estudios.", "Revisa la página oficial desde abril."],
    note: "Los requisitos son los de 2025 y pueden cambiar en 2027.",
    url: "https://www.pronabec.gob.pe/beca-hijos-de-docentes/", source: "Pronabec, página de Beca Hijos de Docentes", checked: "2026-12-26",
    fit: (m) => collect([
      m.teacher === "no" && "Es solo para hijos de docentes de la Carrera Pública Magisterial.",
      m.teacher !== "no" && SCHOOL.includes(m.grade) && "Pide haber terminado la secundaria. Tenla en cuenta para cuando egreses.",
      m.teacher !== "no" && !SCHOOL.includes(m.grade) && m.age >= 29 && "En 2025 pidió menos de 29 años.",
    ], [
      "Falta que Pronabec anuncie la fecha.",
      m.teacher === "nose" && "Confirma si tu mamá o tu papá está en la Carrera Pública Magisterial.",
      m.age >= 22 && "Si tienes 22 años o más, en 2025 debías estar estudiando ya una carrera.",
    ]),
  },
  {
    id: "coar", name: "Colegios de Alto Rendimiento (COAR)", org: "Ministerio de Educación", pitch: "No es una beca universitaria: es estudiar de 3.° a 5.° en un colegio público de alto nivel.",
    opens: "2026-11-02", closes: "2026-11-24",
    dates: ["La inscripción 2027 fue del 2 al 24 de noviembre de 2026.", "La siguiente todavía no se anuncia."],
    who: ["Estudias 2.° de secundaria en un colegio público.", "Tienes buen rendimiento o ganaste un concurso escolar.", "Tienes como máximo 15 años al 31 de marzo del año en que entras.", "Tu mamá, papá o apoderado te autoriza."],
    covers: ["Tres años en uno de los 25 COAR del país"],
    steps: ["Si estás en 1.°, cuida tus notas: te tocaría postular al terminar 2.°.", "Practica razonamiento matemático y comprensión lectora.", "Revisa la página oficial desde octubre."],
    url: "https://admisioncoar.minedu.gob.pe", source: "Minedu, admisión COAR 2027", checked: "2026-12-26",
    fit: (m) => collect([
      !["1", "2"].includes(m.grade) && "Se postula en 2.° de secundaria.",
      ["1", "2"].includes(m.grade) && m.school === "privado" && "Es para estudiantes de colegios públicos.",
      m.grade === "2" && "La inscripción para entrar en 2027 ya cerró.",
      m.grade === "1" && m.age > 14 && "Pide tener como máximo 15 años al empezar 3.°.",
    ], ["Te tocaría inscribirte cuando estés en 2.°. En 2026 fue en noviembre.", m.top !== "si" && "Pide buen rendimiento: sube tus notas desde ahora."]),
  },
];

const DAY = 864e5, FRESH = 30;
/** Días desde hoy hasta una fecha, según el calendario de Perú (UTC-5 todo el año). */
export const daysTo = (date: string, now: number) => Math.round((Date.parse(date + "T00:00:00Z") - Math.floor((now - 5 * 36e5) / DAY) * DAY) / DAY);
export type State = "abierta" | "pronto" | "espera" | "cerrada" | "revisar";
export const STATE: Record<State, string> = { abierta: "Abierta", pronto: "Abre pronto", espera: "Sin fecha todavía", cerrada: "Cerrada", revisar: "Confirma la fecha" };
export function stateOf(b: Beca, now: number): State {
  if (b.closes && daysTo(b.closes, now) < 0) return "cerrada";
  if (-daysTo(b.checked, now) > FRESH) return "revisar";
  if (!b.closes) return "espera";
  return b.opens && daysTo(b.opens, now) > 0 ? "pronto" : "abierta";
}
export const inDays = (n: number) => (n === 0 ? "hoy" : n === 1 ? "mañana" : `en ${n} días`);
/** Lo que más apura: la que cierra o abre antes. */
export function nextDate(b: Beca, now: number) {
  const s = stateOf(b, now);
  return s === "abierta" ? { n: daysTo(b.closes!, now), text: `Cierra ${inDays(daysTo(b.closes!, now))}` } : s === "pronto" ? { n: daysTo(b.opens!, now), text: `Abre ${inDays(daysTo(b.opens!, now))}` } : null;
}

const esc = (s: string) => s.replace(/([\\;,])/g, "\\$1");
const compact = (d: string) => d.replace(/-/g, "");
const after = (d: string) => new Date(Date.parse(d + "T00:00:00Z") + DAY).toISOString().slice(0, 10);
const events = (b: Beca, now: number) => [b.opens && daysTo(b.opens, now) > 0 && { d: b.opens, t: `Abre ${b.name}`, k: "abre" }, b.closes && { d: b.closes, t: `Último día: ${b.name}`, k: "cierra" }].filter((x): x is { d: string; t: string; k: string } => Boolean(x));
/** Eventos de todo el día. Avisa a las 9 a. m. una semana antes, dos días antes y el mismo día. */
export function becaCalendar(b: Beca, now: number) {
  const stamp = new Date(now).toISOString().replace(/[-:]|\.\d+/g, "");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Despega//ES", ...events(b, now).flatMap((e) => ["BEGIN:VEVENT", `UID:${b.id}-${e.k}-${e.d}@despega`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${compact(e.d)}`, `DTEND;VALUE=DATE:${compact(after(e.d))}`, `SUMMARY:${esc(e.t)}`, `DESCRIPTION:${esc("Confirma la fecha en " + b.url)}`, `URL:${b.url}`,
    ...(e.k === "cierra" ? ["-P6DT15H", "-P1DT15H", "PT9H"] : ["PT9H"]).flatMap((t) => ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(e.t)}`, `TRIGGER:${t}`, "END:VALARM"]), "END:VEVENT"]), "END:VCALENDAR", ""].join("\r\n");
}
export function becaGoogle(b: Beca) {
  return "https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: `Último día: ${b.name}`, dates: `${compact(b.closes!)}/${compact(after(b.closes!))}`, details: `Confirma la fecha en ${b.url}` });
}
