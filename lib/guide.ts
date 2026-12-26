/** Indicaciones de cada apartado. Frases cortas y sin palabras técnicas: las lee alguien que entra por primera vez. */
export type GuideId = "inicio" | "practicar" | "diario" | "plan" | "progreso" | "puntajes" | "biblioteca" | "asistente" | "cuenta" | "whatsapp" | "despega";
type Text = { title: string; what: string; /** Con nombre: qué es cada cosa. Sin nombre: pasos en orden. */ items: (string | [name: string, text: string])[]; tip?: string };

/** Recorrido de la app, por etapas. `at`: parte de la página que señala la flecha; usa la primera que esté visible. */
export type Stop = { at: string[]; title: string; find: string; use: string };
export const TOUR: { name: string; stops: Stop[] }[] = [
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

export const GUIDE: Record<GuideId, Text> = {
  inicio: {
    title: "Qué hay en cada apartado", what: "Aquí ves qué te conviene hacer hoy. Lo importante sale siempre en el recuadro amarillo.",
    items: [
      ["Practicar", "resuelve preguntas de exámenes que ya se tomaron."],
      ["Diario", "programa ejercicios por curso, día y hora."],
      ["Bot de WhatsApp", "resuelve esos ejercicios en un chat, desde tu celular."],
      ["Despega", "encuentra becas, sus requisitos y sus fechas."],
      ["Plan", "organiza tu semana de estudio según tus días libres."],
      ["Progreso", "mira en qué cursos vas bien y en cuáles te falta."],
      ["Biblioteca", "abre los solucionarios y guarda exámenes para practicar sin internet."],
      ["Asistente", "pregunta sobre fechas, puntajes, soluciones y temas del examen."],
      ["Mi cuenta", "cambia tu nombre o tu carrera, o cierra tu sesión."],
    ],
    tip: "Si es tu primera vez, empieza con el diagnóstico de 10 preguntas.",
  },
  practicar: {
    title: "Cómo practicar", what: "Aquí resuelves preguntas reales de admisión.",
    items: [
      ["Rápido", "10 preguntas de todos los cursos. Sirve para empezar."],
      ["Examen completo", "un examen entero, con el tiempo del examen real."],
      ["Repasar errores", "vuelve a lo que fallaste."],
      ["Elegir curso, tema y cantidad", "arma tu propia práctica."],
      ["Descartar", "pulsa la equis junto a una alternativa para tacharla."],
      ["Pista", "en una práctica puedes pedir el primer paso."],
    ],
    tip: "En un simulacro corre el tiempo y las soluciones salen al final. En una práctica no hay tiempo y ves la solución después de cada pregunta.",
  },
  diario: {
    title: "Cómo funciona la práctica diaria", what: "Tú decides qué curso te toca y a qué hora. A esa hora te esperan los ejercicios.",
    items: [
      "En Programar, elige el curso, la fecha y la hora.",
      "Agrégala al calendario de tu celular para que te avise.",
      "A la hora, entra aquí y resuelve en tu cuaderno.",
      "Responde con la letra que te salió, pide una pista o di que no lo lograste.",
      "Lee la resolución y pasa al siguiente.",
    ],
    tip: "También puedes resolverla por WhatsApp. Lo conectas en el apartado Bot de WhatsApp.",
  },
  whatsapp: {
    title: "Cómo funciona el bot de WhatsApp", what: "Es la misma práctica diaria, pero dentro de un chat. Primero la programas en Diario y luego la resuelves en WhatsApp.",
    items: [
      "Pulsa Conectar WhatsApp y acepta el aviso.",
      "Envía el mensaje con tu código desde tu celular. Así el bot sabe que eres tú.",
      "A la hora programada, escribe empezar. El bot no te escribe primero.",
      "Te llega la pregunta en una imagen. Responde solo con la letra, por ejemplo B.",
      "Si te trabas, escribe pista o no lo logré. Para continuar, escribe siguiente.",
    ],
    tip: "Escribe menú para ver estas indicaciones en el chat, o salir para desconectarte y borrar tu número.",
  },
  despega: {
    title: "Cómo usar Despega", what: "Aquí encuentras becas para el colegio, el instituto y la universidad.",
    items: [
      "Responde ¿A qué puedo postular? para ver qué te conviene revisar.",
      "Abre una beca y mira si cumples los requisitos.",
      "Agrega la fecha a tu calendario para que no se te pase.",
      "Postula solo en la web oficial de la beca.",
    ],
    tip: "Las notas de 3.°, 4.° y 5.° cuentan para varias becas. Empieza a mirarlas desde ahora.",
  },
  plan: {
    title: "Cómo usar tu plan", what: "Aquí armas tu horario de la semana. La web reparte los cursos por ti.",
    items: [
      "Pon la fecha de tu examen, si ya la sabes.",
      "Elige cuántos minutos y qué días puedes estudiar.",
      "Pulsa Empezar este plan.",
      "Cada día busca la fila que dice Hoy y pulsa Empezar.",
    ],
    tip: "El plan da más sesiones a los cursos que más pesan y en los que más fallas, por eso cambia con tus resultados.",
  },
  progreso: {
    title: "Cómo leer tu progreso", what: "Aquí ves si te estás acercando a tu meta.",
    items: [
      ["Pronóstico", "cuánto podrías sacar hoy. Aparece después de 4 simulacros de 10 preguntas o más."],
      ["Aciertos por curso", "una barra larga es buena señal. Una corta te dice qué estudiar."],
      ["Mapa de temas", "qué temas dominas y cuáles te conviene practicar primero."],
      ["Historial", "todo lo que resolviste. Pulsa Ver reporte para revisar tus errores."],
    ],
    tip: "El pronóstico es un cálculo aproximado. No asegura el ingreso.",
  },
  puntajes: {
    title: "Cómo leer los puntajes", what: "Aquí ves cuánto se necesitó para entrar a cada carrera en los exámenes anteriores.",
    items: [
      "Elige tu carrera.",
      "Toca un examen en la línea de tiempo.",
      "Compara el puntaje más alto, el del último que ingresó y el máximo posible.",
    ],
    tip: "El puntaje del último ingresante cambia en cada examen. Úsalo como referencia y apunta un poco más alto.",
  },
  biblioteca: {
    title: "Cómo usar la biblioteca", what: "Aquí están los solucionarios, uno por examen.",
    items: [
      ["Abrir o Descargar", "lee el solucionario aquí o guárdalo en tu equipo."],
      ["Mis notas", "escribe lo que quieras recordar y marca en qué página te quedaste."],
      ["Practicar sin internet", "guarda un examen con wifi y resuélvelo después sin datos."],
    ],
  },
  asistente: {
    title: "Qué puedes preguntar", what: "Escribe tu duda como se la dirías a un profesor.",
    items: [
      ["Del examen", "fechas, requisitos, puntajes y becas."],
      ["De ti", "en qué curso vas peor o qué te conviene repasar."],
      ["De un tema", "por ejemplo, cómo se resuelve una regla de tres."],
    ],
    tip: "Puede equivocarse. Confirma fechas y requisitos en la web oficial, y no escribas datos personales.",
  },
  cuenta: {
    title: "Qué puedes hacer aquí", what: "Aquí están tus datos y tu sesión.",
    items: [
      ["Tu perfil", "cambia tu nombre, el examen al que postulas o tu carrera."],
      ["Actualizar ahora", "trae lo que resolviste en otro celular o computadora."],
      ["Cerrar sesión", "hazlo siempre si la computadora no es tuya."],
      ["Borrar mis datos", "elimina todo tu avance. No se puede recuperar."],
    ],
  },
};
