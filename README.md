# Cumbre: preparación gratuita para estudiantes de Áncash

**Aplicación en línea: [https://plataforma-admision.amplify.app](https://plataforma-admision.amplify.app/)**

[Probar 10 preguntas sin cuenta](https://plataforma-admision.amplify.app/probar) | [Ver becas](https://plataforma-admision.amplify.app/despega) | [Autor](#autor)

Cumbre es una plataforma web para prepararse para el examen de admisión de la UNASAM (Área A, Ingenierías) y para Beca 18. La diseñé, la construí y la publiqué con una condición: **que funcione sin pagar servicios**.

![Portada de Cumbre](docs/img/pantalla_portada.png)

## El problema

Un estudiante de Áncash que postula a la UNASAM encuentra exámenes pasados en PDF, pero necesita algo más:

- Saber si le alcanza para la carrera que quiere.
- Entender qué tema estudiar primero.
- Practicar aunque su internet falle.
- Enterarse a tiempo de las becas a las que puede postular.

## La solución

| Necesidad del estudiante | Qué construí |
|---|---|
| «Es mi primera vez aquí» | Recorrido en tres etapas con flechas: qué hay en cada apartado y para qué sirve, más una lista de primeros pasos que se marca sola |
| «¿Me alcanza para mi carrera?» | Pronóstico del puntaje con un rango probable, comparado con los puntajes de ingreso de 12 carreras desde 2016 |
| «¿Qué estudio hoy?» | Mapa de 180 temas que señala dónde conviene practicar, plan según su horario y repaso de errores |
| «Quiero practicar con preguntas reales» | Simulador con 1003 preguntas de 13 exámenes y 144 ejercicios propios, con solución paso a paso |
| «En el celular no leo los escaneos» | Preguntas convertidas a texto, con fórmulas en LaTeX, tablas y figuras redibujadas |
| «Me trabo y no sé cómo empezar» | Pista con el primer paso, alternativas que se pueden tachar y respuesta inmediata en las prácticas |
| «Mi internet es inestable» | Los exámenes quedan guardados en el equipo y el avance se envía cuando vuelve la conexión |
| «No sé a qué beca postular» | Despega: preguntas cortas que muestran qué becas revisar, con fechas, requisitos y web oficial |
| «Prefiero estudiar desde un chat» | Bot de WhatsApp con ejercicios, corrección de la respuesta y resolución paso a paso |

| Una pregunta con su solución | Mapa de temas |
|---|---|
| ![Pregunta de Física con figura, respuesta y solución](docs/img/pantalla_pregunta.png) | ![Mapa de temas con recomendaciones](docs/img/pantalla_mapa_temas.png) |

![Despega, el buscador de becas](docs/img/pantalla_despega.png)

![Inicio del estudiante, con su siguiente paso y su meta](docs/img/pantalla_inicio.png)

| Recorrido de bienvenida | Indicaciones dentro de cada apartado |
|---|---|
| ![Recorrido guiado para quien entra por primera vez](docs/img/pantalla_recorrido.png) | ![Cuadro con flecha que explica cómo armar el plan](docs/img/pantalla_guia_plan.png) |

## Arquitectura

![Arquitectura de Cumbre](docs/img/arquitectura_cumbre.png)

Casi todo se calcula en el navegador y las páginas son estáticas. Solo el tutor y el bot ejecutan código en el servidor. Así la web responde rápido y cuida el plan gratuito.

| Capa | Tecnologías |
|---|---|
| **Web** | Next.js, React, TypeScript, modo sin conexión con service worker |
| **Contenido** | LaTeX convertido a HTML con KaTeX antes de publicar, figuras en SVG |
| **Datos** | PostgreSQL 17, 14 tablas con reglas por fila, 5 migraciones versionadas |
| **IA y modelado** | Regresión bayesiana, RAG con BM25, Amazon Bedrock |
| **Integraciones** | API de WhatsApp de Meta, calendario, Better Auth |
| **Publicación** | GitHub y AWS Amplify Gen 3, con 18 pruebas automáticas antes de publicar |

## Decisiones de producto

| Situación | Decisión | Qué se sacrifica |
|---|---|---|
| Sin presupuesto y con horas de base de datos limitadas | Calcular en el navegador y guardar una copia local | Los cambios hechos en otro equipo pueden tardar en verse |
| Pocos simulacros por estudiante | Regresión bayesiana, porque ARIMA y los árboles necesitan más historial | Rangos amplios al inicio |
| Material pequeño y con términos precisos | Buscar con BM25, sin pagar una base vectorial | Reconoce peor las preguntas escritas con otras palabras |
| Hay usuarios menores de edad | Pedir permiso de un adulto y filtrar las preguntas antes de la IA | Un paso más antes de usarla |
| Las fechas de becas cambian | Ocultarlas si pasan 30 días sin revisar | Requiere revisión semanal |
| Quien entra por primera vez no conoce la app | Recorrido por etapas de 3 o 4 pasos que se puede saltar, porque [los tutoriales largos no mejoran el uso](https://www.nngroup.com/articles/mobile-app-onboarding/), y una lista de tareas para aprender usando la app | Quien lo salta descubre algunas funciones más tarde |

## Problemas reales que resolví

**La publicación fallaba en AWS.** Leí el registro y encontré que una versión del adaptador unía todas las rutas en una sola, demasiado larga. Fijé la versión anterior y la publicación volvió a funcionar.

**Los usuarios veían una versión antigua.** El navegador guardaba las páginas. Cambié la regla de caché y agregué un aviso cuando hay una versión nueva.

**El bot no respondía y no mostraba ningún error.** Agregué un registro del motivo, sin guardar mensajes ni números. Mostró que la firma no coincidía por una clave mal guardada. Al corregirla, el bot empezó a recibir mensajes y a conectar cuentas.

**Las preguntas eran imágenes escaneadas.** En el celular se leían mal y no se podían buscar. Pasé las 1003 a texto, redibujé las figuras y comparé el resultado con los escaneos, con lectura automática y revisión visual.

**Había 27 preguntas con clave dudosa y no contaban para el puntaje.** Las revisé con apoyo de IA, contrastando el enunciado original. En 15 había una respuesta mejor sustentada. Las otras 12 admitían más de una, así que las reemplacé por preguntas similares. La web avisa cuáles son y permite ver la original.

**Unos ejercicios nuevos no se habrían guardado.** Al agregarlos encontré que sus números superaban el máximo que acepta la base. Cambié el rango antes de publicar y agregué una prueba que lo vigila.

## Pronóstico del puntaje

Lo evalué con 20 000 estudiantes simulados (`python docs/evaluar_pronostico.py`):

| Método | Error absoluto medio |
|---|---|
| **Pronóstico bayesiano** | **7.4 puntos porcentuales** |
| Repetir el último simulacro | 10.0 puntos porcentuales |
| Promedio de todos los simulacros | 10.9 puntos porcentuales |

El intervalo del 80 % contuvo el resultado en el 78.1 % de los casos.

**Límite:** los datos son simulados y siguen supuestos parecidos a los del modelo, así que el resultado es optimista. La validación con puntajes reales es parte de la siguiente etapa.

## Tutor con IA

1. **Filtra** señales de crisis, contenido para adultos y pedidos de trampa.
2. **Quita** los correos, celulares y DNI que reconoce.
3. **Busca** entre 1677 fragmentos de soluciones, temarios, reglamentos y bases.
4. **Responde** con esos fragmentos y cita la fuente. Sin una cita válida, no se presenta como verificada.
5. **Limita** el uso a 15 preguntas diarias por estudiante y 2500 al mes en total.

## Versión 1

| Componente | Qué incluye |
|---|---|
| **Banco de preguntas** | 13 exámenes: 10 ordinarios de la UNASAM (2017-II a 2026-II) y 3 de Beca 18 (2023 a 2025). Son 1003 preguntas: 991 originales y 12 adaptadas, porque la original admitía más de una respuesta |
| **Simulador** | Examen completo, práctica por tema, repaso de errores y simulacro sin cuenta |
| **Interacción** | Pistas, alternativas que se tachan, respuesta inmediata en las prácticas, deslizar para cambiar de pregunta, atajos de teclado, aviso de preguntas sin responder y mapa de resultados que abre cada solución |
| **Guía de uso** | Bienvenida, recorrido en tres etapas y lista de primeros pasos. En cada apartado, cuadros con flechas explican una sola vez cómo usarlo, y se pueden repetir |
| **Portada y difusión** | Aciertos que pidió cada carrera, reto por enlace con las mismas preguntas y tarjeta del resultado para compartir. No incluyen el nombre del estudiante |
| **Diseño** | Un mismo paisaje, el Huascarán con un camino de respuestas, en la portada y en cada apartado. El camino se marca según el avance del estudiante |
| **Pronóstico, plan y mapa de temas** | Cálculo en el navegador, con pruebas automáticas |
| **Despega** | Buscador de becas con requisitos, fechas y web oficial |
| **Tutor con IA** | Búsqueda en el material, Amazon Bedrock y citas de la fuente |
| **Bot de WhatsApp** | Vinculación con código, práctica guiada y corrección automática, sobre la API de Meta |
| **Uso sin conexión** | Exámenes guardados en el equipo y envío del avance al volver la señal |
| **Calidad** | 18 pruebas que se ejecutan antes de cada publicación |

**Siguiente etapa:** un piloto con estudiantes de Áncash para medir si vuelven a practicar, si mejoran entre simulacros y qué tan cerca queda el pronóstico de su puntaje real.

## Lo que aprendí

- A empezar por la necesidad del estudiante y elegir después la tecnología.
- A diseñar con límites reales de costo, conexión y privacidad.
- A comparar un modelo contra opciones simples y a explicar sus límites.
- A encontrar fallas en producción con registros y pruebas, no por intuición.

## Dónde mirar el código

| Archivo | Contenido |
|---|---|
| [`lib/stats.ts`](lib/stats.ts) | Modelo de pronóstico |
| [`lib/topics.ts`](lib/topics.ts) | Estado de cada tema y recomendación |
| [`lib/becas.ts`](lib/becas.ts) | Reglas y fechas de las becas |
| [`server/search.ts`](server/search.ts), [`server/tutor.ts`](server/tutor.ts) | Búsqueda BM25, armado de la consulta y validación de citas |
| [`server/guard.ts`](server/guard.ts) | Filtros de seguridad |
| [`server/whatsapp.ts`](server/whatsapp.ts) | Lógica del bot |
| [`components/exam.tsx`](components/exam.tsx), [`components/tour.tsx`](components/tour.tsx) | Examen interactivo y recorrido guiado |
| [`migrations/`](migrations) | Tablas y reglas de acceso |
| [`tests/`](tests) | Pruebas de lógica, datos y seguridad |
| [`docs/Cumbre_Arquitectura.ipynb`](docs/Cumbre_Arquitectura.ipynb) | Análisis de datos y detalle técnico |

## Ejecutarlo

```bash
npm install
npm run dev
npm test
```

Abre `http://localhost:3000`. Sin servidor funciona en modo de prueba y guarda los datos en el navegador. La configuración completa está en [LEEME.md](LEEME.md).

## Fuentes de los exámenes

- **UNASAM:** [exámenes de procesos anteriores](https://admision.unasam.edu.pe/examenes2), en el portal de admisión
- **Beca 18, PRONABEC:** exámenes de las convocatorias [2023](https://www.pronabec.gob.pe/wp-content/uploads/2026/10/examen-1-beca-18-convocatoria-2023.pdf), [2024](https://www.pronabec.gob.pe/wp-content/uploads/2026/10/examen-2-beca-18-convocatoria-2024.pdf) y [2025](https://www.pronabec.gob.pe/wp-content/uploads/2026/10/examen-3-beca-18-convocatoria-2025.pdf)

## Autor

**Wilder Espinoza Luna**. Estudio el último año de Estadística en la Universidad Nacional Mayor de San Marcos. Me interesan los roles de ML Engineer y AI Engineer en los que pueda convertir datos y modelos en productos útiles.

[GitHub](https://github.com/wilder14-eslu) | [LinkedIn](https://www.linkedin.com/in/wilder-eslu)

---

Proyecto independiente, sin relación con la UNASAM ni con PRONABEC. Las claves y soluciones de la UNASAM son propuestas, no oficiales. Las claves de Beca 18 son las publicadas por PRONABEC.
