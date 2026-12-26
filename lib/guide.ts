/** Recorrido de la app, por etapas. `at`: parte de la página que señala la flecha; usa la primera que esté visible. */
export type Stop = { at: string[]; title: string } & ({ find: string; use: string } | { text: string });
export type Stage = { name: string; stops: Stop[] };
export const TOUR: Stage[] = [
  { name: "Lo esencial", stops: [
    { at: ["hoy"], title: "Tu siguiente paso", find: "La actividad que más te conviene ahora: el diagnóstico, la sesión de tu plan o el repaso de tus errores.", use: "Empezar a estudiar de inmediato, sin perder tiempo decidiendo por dónde." },
    { at: ["pasos"], title: "Tus primeros pasos", find: "Cuatro tareas en orden: medir tu nivel, armar tu plan, corregir tus errores y practicar a diario.", use: "Formar una rutina de preparación. Cada tarea se marca sola cuando la cumples." },
    { at: ["meta"], title: "Tu meta", find: "Una cartilla con un círculo por cada pregunta del examen. Los amarillos son los aciertos que exige tu meta.", use: "Saber cuántas preguntas necesitas acertar, y no solo qué puntaje buscas." },
  ] },
  { name: "Para estudiar", stops: [
    { at: ["/simulador"], title: "Practicar", find: "Preguntas de exámenes anteriores, por curso y tema, y simulacros con el tiempo del examen real.", use: "Entrenar lo que se evalúa. En una práctica ves la solución al momento; en un simulacro, al terminar." },
    { at: ["/diario"], title: "Diario", find: "Ejercicios programados para el curso, el día y la hora que elijas.", use: "Mantener el hábito de estudio. Resuelves en tu cuaderno, respondes con la letra y revisas el procedimiento." },
    { at: ["/plan"], title: "Plan", find: "Un horario semanal que da más sesiones a los cursos con más peso y a los que más te cuestan.", use: "Repartir bien tu tiempo hasta la fecha del examen." },
    { at: ["/progreso"], title: "Progreso", find: "Tus aciertos por curso, el mapa de temas y un pronóstico de puntaje, que aparece después de cuatro simulacros.", use: "Decidir qué repasar a partir de tus resultados." },
  ] },
  { name: "Para apoyarte", stops: [
    { at: ["/biblioteca"], title: "Biblioteca", find: "Solucionarios con el procedimiento de cada pregunta y exámenes que puedes guardar para usar sin internet.", use: "Entender cómo se resuelve cada ejercicio y anotar lo que quieras recordar." },
    { at: ["/despega"], title: "Despega", find: "Becas de estudio con sus requisitos, sus fechas y el enlace a su web oficial.", use: "Preparar tu postulación con tiempo y no perder una convocatoria." },
    { at: ["/asistente"], title: "Asistente", find: "Respuestas sobre el examen, los temas y tus propios resultados.", use: "Aclarar dudas mientras estudias. Puede equivocarse: confirma las fechas en la web oficial." },
  ] },
];

/** Indicaciones de cada apartado: salen una sola vez, señaladas sobre la página. Frases cortas y sin palabras técnicas. */
const stop = (at: string, title: string, text: string): Stop => ({ at: [at], title, text });
export const PAGES = {
  practicar: [
    stop("rapido", "Empieza con uno rápido", "Son 10 preguntas de todos los cursos. Úsalo para medir cómo estás o cuando tienes poco tiempo."),
    stop("completo", "Rinde un examen completo", "Resuelves un examen entero con el tiempo real. Las soluciones aparecen cuando terminas."),
    stop("errores", "Repasa tus errores", "Vuelves a las preguntas que fallaste. Se activa después de tu primer simulacro."),
    stop("elegir", "Arma tu propia práctica", "Elige curso, tema, dificultad y cantidad. En el modo Práctica no corre el tiempo y puedes pedir una pista."),
  ],
  diario: [
    stop("cursos", "Elige los cursos", "Toca uno o varios. Si eliges solo uno, también puedes escoger el tema."),
    stop("cuando", "Pon el día y la hora", "Decide además cuántos ejercicios quieres y si se repiten cada semana."),
    stop("programar", "Guárdala", "Pulsa Programar. A esa hora encontrarás tus ejercicios en esta página y en Inicio."),
    stop("proximas", "Resuelve cuando te toque", "Trabaja en tu cuaderno y responde con la letra. Aquí ves tus próximas prácticas y puedes pasarlas al calendario de tu celular."),
  ],
  plan: [
    stop("fecha", "Indica tu fecha y tu tiempo", "Escribe la fecha de tu examen, si ya la sabes, y cuántos minutos puedes estudiar por día."),
    stop("dias", "Marca tus días de estudio", "Toca los días en que sí puedes estudiar. Los cursos se reparten solos, según su peso en el examen y tus errores."),
    stop("empezar", "Guarda tu plan", "Pulsa Empezar este plan. Puedes cambiarlo cuando quieras."),
    stop("hoy", "Estudia lo que toca hoy", "Con el plan guardado, busca cada día la fila Hoy y pulsa Empezar. Las semanas siguientes cambian con tus resultados."),
  ],
  progreso: [
    stop("comparar", "Compara tu puntaje con tu meta", "Mira cuánto te falta para tu carrera o tu beca. El pronóstico aparece después de cuatro simulacros de 10 preguntas o más."),
    stop("temas", "Decide qué reforzar", "Empieza por los temas recomendados y pulsa Practicar para resolver ejercicios de cada uno."),
    stop("barras", "Revisa tus cursos", "Una barra larga indica que vas bien. Una corta señala un curso que debes reforzar."),
    stop("historial", "Vuelve a tus resultados", "Pulsa Ver reporte para revisar en qué te equivocaste en cada intento."),
  ],
  puntajes: [
    stop("carrera", "Elige tu carrera", "Verás con qué puntaje se ingresó a ella en los exámenes anteriores."),
    stop("linea", "Toca un examen", "Compara el puntaje más alto, el del último ingresante y el máximo posible. Cambian en cada proceso: úsalos como referencia."),
  ],
  biblioteca: [
    stop("sininternet", "Practica sin internet", "Con wifi, toca un examen para guardarlo. Después podrás resolverlo sin datos."),
    stop("solucionario", "Abre un solucionario", "Trae las preguntas del examen con su procedimiento. Puedes leerlo aquí o descargarlo."),
    stop("notas", "Guarda tus notas", "Anota lo importante y marca en qué página te quedaste para seguir después."),
  ],
  asistente: [
    stop("ejemplos", "Prueba con un ejemplo", "Toca una de estas preguntas para ver qué dudas puede resolver."),
    stop("preguntar", "O escribe la tuya", "Hazla como se la harías a un profesor. No pongas datos personales y confirma las fechas en la web oficial."),
  ],
  whatsapp: [
    stop("conectar", "Conecta tu celular", "Se hace una sola vez: acepta el aviso y envía desde tu WhatsApp el mensaje con tu código."),
    stop("irdiario", "Programa tus ejercicios", "El bot usa las prácticas que guardas en Diario. Elige ahí el curso, el día y la hora."),
  ],
  despega: [
    stop("verificar", "Descubre a qué puedes postular", "Responde unas preguntas cortas y verás qué becas te conviene revisar."),
    stop("becas", "Revisa cada beca", "Toca una para ver sus requisitos, sus fechas y qué hacer ahora. Postula solo en su web oficial."),
  ],
  cuenta: [
    stop("perfil", "Mantén tus datos al día", "Cambia aquí tu nombre, el examen o la carrera a la que postulas. Tu meta se ajusta sola."),
    stop("actualizar", "Trae tu avance", "Si practicaste en otro celular o computadora, pulsa aquí para ver esos resultados."),
    stop("salir", "Cierra tu sesión", "Hazlo siempre que uses una computadora que no es tuya."),
  ],
} satisfies Record<string, Stop[]>;
export type GuideId = keyof typeof PAGES;
