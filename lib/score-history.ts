// Puntajes de los ingresantes por examen ordinario, 2016-I a 2026-I. Solo máximos y mínimos: no hay datos personales.
// Fuente: Panel estadístico de admisión de pregrado, DAAE UNASAM (actualizado en agosto de 2026), consultado el 25/12/2026.
// questions: número de preguntas. source: "examen" = leído en el cuadernillo; "prensa" = nota que cita al portal de la universidad;
// "deducido" = no hay cuadernillo; se deduce de los procesos vecinos y de que hubo puntajes sobre 320.
// blank: puntos por pregunta en blanco. Acierto +4 y error -0.5 en todos.
export type Process = { id: string; questions: number; blank: number; source: "examen" | "prensa" | "deducido" };
export const PROCESSES: Process[] = [
  { id: "2016-I", questions: 100, blank: 0, source: "deducido" },
  { id: "2016-II", questions: 100, blank: 0, source: "deducido" },
  { id: "2017-I", questions: 100, blank: 0, source: "examen" },
  { id: "2017-II", questions: 100, blank: 0, source: "examen" },
  { id: "2018-I", questions: 100, blank: 0, source: "examen" },
  { id: "2018-II", questions: 100, blank: 0, source: "examen" },
  { id: "2019-I", questions: 100, blank: 0, source: "examen" },
  { id: "2019-II", questions: 100, blank: 0, source: "examen" },
  { id: "2021-I", questions: 100, blank: 0, source: "deducido" },
  { id: "2021-II", questions: 100, blank: 0, source: "deducido" },
  { id: "2022-I", questions: 100, blank: 0, source: "deducido" },
  { id: "2022-II", questions: 100, blank: 0, source: "deducido" },
  { id: "2023-I", questions: 100, blank: 0, source: "deducido" },
  { id: "2023-II", questions: 80, blank: 0, source: "deducido" },
  { id: "2024-I", questions: 80, blank: 0, source: "prensa" },
  { id: "2024-II", questions: 80, blank: 0, source: "examen" },
  { id: "2025-I", questions: 80, blank: 0, source: "examen" },
  { id: "2025-II", questions: 80, blank: 0, source: "examen" },
  { id: "2026-I", questions: 80, blank: -0.05, source: "examen" },
];
/** Por carrera y en el orden de PROCESSES: [puntaje del último ingresante, puntaje más alto]. */
export const SCORES: Record<string, [number, number][]> = {
  "Ingeniería Civil": [[169.5, 248.5], [101, 254], [101.5, 220.5], [103, 324.5], [101.5, 276.5], [121.5, 338.5], [104.5, 233], [103, 319], [103, 355], [101.5, 328], [139.5, 346], [167.5, 286], [101, 337.5], [189.5, 250], [207.5, 284], [191, 256], [176, 275.5], [190.5, 279.5], [169.7, 252.95]],
  "Ingeniería de Minas": [[110.5, 177], [100.5, 178.5], [100, 206.5], [102, 219], [103, 263], [120.5, 340], [100, 285], [102, 291.5], [107.5, 368.5], [100, 267.5], [101, 346], [100.5, 278.5], [100, 301], [134, 215], [129.5, 183], [125, 272.5], [113, 149.5], [120, 271.5], [139.55, 230]],
  "Ingeniería de Sistemas e Informática": [[112, 225], [101, 166.5], [101, 166.5], [102, 213], [102.5, 219], [118, 344.5], [101, 178.5], [103.5, 337], [101, 292], [100, 298.5], [113, 350.5], [136, 305.5], [105.5, 231], [159.5, 257], [132.5, 226], [122.5, 234.5], [116.5, 270.5], [118.5, 260], [131.45, 246.2]],
  "Ingeniería Industrial": [[96.5, 185], [100, 225.5], [100, 204], [102, 266], [64.5, 212], [126, 312], [104.5, 305.5], [101.5, 368.5], [105, 368.5], [100, 186.5], [112.5, 310], [114, 182], [105.5, 214.5], [145, 231.5], [126, 284], [123.5, 242], [120.5, 184.5], [109.5, 188.5], [117.05, 212.9]],
  "Arquitectura y Urbanismo": [[142, 229], [101, 199.5], [114.5, 178], [104.5, 221], [102.5, 240.5], [122, 252.5], [100.5, 216], [100, 311.5], [100.5, 337], [102.5, 332.5], [110, 257], [119, 192.5], [104, 287.5], [139, 242.5], [132, 202.5], [120.5, 233.5], [122, 194], [108, 231.5], [115.25, 186.35]],
  "Ingeniería Agronómica": [[102.5, 141], [111.5, 111.5], [107.5, 109.5], [105.5, 295.5], [100.5, 130], [101.5, 175.5], [112, 122], [105, 202.5], [103.5, 269], [100.5, 168.5], [103.5, 190], [101.5, 127], [100.5, 122.5], [100, 177], [100.5, 151], [101, 261], [100.5, 122], [100, 213], [107.6, 144.5]],
  "Ingeniería Ambiental": [[113, 224], [100, 213.5], [100.5, 237], [105, 232.5], [100, 224.5], [119, 303], [102, 217], [100, 257.5], [101, 296.5], [100, 212.5], [112.5, 137], [105, 239.5], [100, 287.5], [114.5, 197.5], [125, 288.5], [102, 265.5], [110.5, 163], [105, 207], [107.15, 275]],
  "Matemática": [[106, 123.5], [114, 186.5], [107.5, 140], [105.5, 210], [103, 204], [118, 166], [110, 183.5], [112, 264], [128, 204.5], [121, 232], [101.5, 101.5], [105.5, 127.5], [113, 129.5], [102, 276], [104, 206], [100.5, 189.5], [102.5, 128.5], [101.5, 162.5], [104.45, 174.65]],
  "Estadística e Informática": [[104, 104], [102, 109.5], [104, 115.5], [117.5, 117.5], [106.5, 118], [108, 213.5], [108.5, 119.5], [105.5, 105.5], [100, 107.5], [107.5, 107.5], [102, 108.5], [114, 159.5], [103, 207.5], [100.5, 175], [100.5, 128.5], [102, 275.5], [102, 122], [104, 213.5], [103.1, 103.1]],
  "Ingeniería Sanitaria": [[100.5, 142.5], [101, 168], [101, 168], [101.5, 154.5], [100, 136], [120.5, 270], [100, 155.5], [101, 164], [125, 309], [103.5, 292.5], [102, 141.5], [101, 133.5], [102.5, 161], [100, 177], [100.5, 199], [104, 160], [101.5, 163.5], [103.5, 161.5], [100.85, 144.05]],
  "Ingeniería de Industrias Alimentarias": [[111, 120.5], [100.5, 129], [123.5, 123.5], [105.5, 144], [104.5, 132.5], [100.5, 195], [131.5, 147], [102.5, 120], [107.5, 238], [100.5, 111.5], [110, 110], [100, 188], [100, 149], [101, 196], [101, 159], [100, 140.5], [113, 152.5], [112.5, 218.5], [100.85, 225.95]],
  "Ingeniería Agrícola": [[100, 139.5], [102, 158], [100.5, 135.5], [101, 167], [100.5, 153], [103, 271], [101, 152.5], [101, 266.5], [107, 216.5], [103, 157], [100.5, 136.5], [100.5, 139], [102, 219], [100.5, 178], [100, 201], [100, 189], [100.5, 207.5], [102.5, 174.5], [100.4, 138.2]],
};
export const POINTS = 4;
export const maxScore = (p: Process) => p.questions * POINTS;
