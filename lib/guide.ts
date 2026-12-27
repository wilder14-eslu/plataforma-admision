/** Recorrido de la app, por etapas. `at`: parte de la página que señala la flecha; usa la primera que esté visible. */
export type Stop = { at: string[]; title: string } & ({ find: string; use: string } | { text: string });
export type Stage = { name: string; stops: Stop[] };
export const TOUR: Stage[] = [
  { name: "Lo esencial", stops: [
    { at: ["hoy"], title: "Empieza por aquí", find: "Lo que más te conviene hoy, ya elegido.", use: "Estudiar de inmediato, sin pensar por dónde." },
    { at: ["pasos"], title: "Tus primeros pasos", find: "Cuatro tareas, en orden.", use: "Crear tu rutina. Se marcan solas al cumplirlas." },
    { at: ["meta"], title: "Tu meta, en preguntas", find: "Un círculo por cada pregunta del examen.", use: "Saber cuántas debes acertar: son las amarillas." },
  ] },
  { name: "Para estudiar", stops: [
    { at: ["/simulador"], title: "Practicar", find: "Preguntas que ya salieron en el examen.", use: "Llegar con el formato y el tiempo ya conocidos." },
    { at: ["/diario"], title: "Diario", find: "Ejercicios el día y la hora que elijas.", use: "Avanzar un poco cada día y no perder el ritmo." },
    { at: ["/plan"], title: "Plan", find: "Un horario semanal hecho para ti.", use: "Dar más tiempo a lo que más pesa y más te cuesta." },
    { at: ["/progreso"], title: "Progreso", find: "Tus aciertos por curso y por tema.", use: "Repasar justo lo que te falta." },
  ] },
  { name: "Para apoyarte", stops: [
    { at: ["/biblioteca"], title: "Biblioteca", find: "Exámenes resueltos paso a paso.", use: "Entender cada respuesta, incluso sin internet." },
    { at: ["/despega"], title: "Despega", find: "Becas con requisitos, fechas y web oficial.", use: "Postular a tiempo y no perder una oportunidad." },
    { at: ["/asistente"], title: "Asistente", find: "Respuestas sobre el examen y tus resultados.", use: "Resolver dudas al momento. Confirma las fechas en la web oficial." },
  ] },
];

/** Indicaciones de cada apartado: salen una sola vez, señaladas sobre la página. Frases cortas y sin palabras técnicas. */
const stop = (at: string, title: string, text: string): Stop => ({ at: [at], title, text });
export const PAGES = {
  practicar: [
    stop("rapido", "Mide tu nivel hoy", "10 preguntas y sabrás en qué curso empezar."),
    stop("completo", "Vive el examen real", "Mismo tiempo y mismas reglas. Al terminar ves cada solución."),
    stop("errores", "Convierte errores en puntos", "Vuelve a las que fallaste hasta que te salgan."),
    stop("elegir", "Practica a tu manera", "Elige curso y tema. Sin reloj y con pistas."),
  ],
  diario: [
    stop("cursos", "¿Qué quieres mejorar?", "Elige uno o varios cursos."),
    stop("cuando", "Ponle día y hora", "Unos pocos ejercicios bastan para crear el hábito."),
    stop("programar", "Listo: prográmalo", "Tus ejercicios te esperarán aquí a esa hora."),
    stop("proximas", "Cumple tu práctica", "Aquí verás lo que viene. Puedes pasarlo a tu calendario."),
  ],
  plan: [
    stop("fecha", "¿Cuánto tiempo tienes?", "Pon la fecha del examen y tus minutos por día."),
    stop("dias", "Elige tus días", "Repartimos los cursos según su peso y tus errores."),
    stop("empezar", "Haz tuyo este plan", "Guárdalo con un toque. Puedes cambiarlo cuando quieras."),
    stop("hoy", "Solo mira qué toca hoy", "Entra, pulsa Empezar y avanza. El plan se ajusta a tus resultados."),
  ],
  progreso: [
    stop("comparar", "¿Qué tan cerca estás?", "Compara tu puntaje con el de tu carrera o beca."),
    stop("temas", "Repasa lo que más suma", "Empieza por los temas recomendados y pulsa Practicar."),
    stop("barras", "Tus cursos, de un vistazo", "Barra larga: vas bien. Barra corta: toca reforzar."),
    stop("historial", "Mira cuánto avanzaste", "Abre cada intento y revisa en qué fallaste."),
  ],
  puntajes: [
    stop("carrera", "Busca tu carrera", "Descubre con qué puntaje se ingresó en cada examen."),
    stop("linea", "Toca un examen", "Verás el puntaje más alto y el último que ingresó. Es una referencia."),
  ],
  biblioteca: [
    stop("sininternet", "Estudia sin gastar datos", "Guarda un examen con wifi y resuélvelo donde quieras."),
    stop("solucionario", "Mira cómo se resuelve", "Cada pregunta, con su procedimiento."),
    stop("notas", "Tus apuntes, a la mano", "Anota lo clave y marca en qué página te quedaste."),
  ],
  asistente: [
    stop("ejemplos", "Pregunta sin pena", "Toca un ejemplo y mira cómo responde."),
    stop("preguntar", "Escribe tu duda", "Como a un profesor. No pongas datos personales."),
  ],
  whatsapp: [
    stop("conectar", "Practica desde WhatsApp", "Conéctalo una sola vez con tu código."),
    stop("irdiario", "Elige qué practicar", "El bot usa los ejercicios que programas en Diario."),
  ],
  despega: [
    stop("verificar", "¿Qué beca es para ti?", "Responde unas preguntas cortas y descúbrelo."),
    stop("becas", "No pierdas la fecha", "Toca una beca y mira requisitos, plazos y web oficial."),
  ],
  cuenta: [
    stop("perfil", "Tu meta, siempre al día", "Si cambias de carrera, tu meta se ajusta sola."),
    stop("actualizar", "Tu avance va contigo", "¿Practicaste en otro equipo? Tráelo aquí."),
    stop("salir", "Protege tu cuenta", "Cierra sesión si la computadora no es tuya."),
  ],
} satisfies Record<string, Stop[]>;
export type GuideId = keyof typeof PAGES;
