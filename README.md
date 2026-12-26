# Cumbre: preparación gratuita para estudiantes de Áncash

**[Abrir la aplicación](https://plataforma-admision.amplify.app/)** | [Ver becas, sin crear cuenta](https://plataforma-admision.amplify.app/despega) | [Autor](#autor)

Cumbre es una plataforma web para prepararse para el examen de admisión de la UNASAM (Área A, Ingenierías) y para Beca 18. La diseñé, la construí y la publiqué con una condición: **que funcione sin pagar servicios**.

![Pantalla de inicio de Cumbre](docs/img/pantalla_inicio.png)

## El problema

Un estudiante de Áncash que postula a la UNASAM encuentra exámenes pasados en PDF, pero necesita algo más:

- Saber si le alcanza para la carrera que quiere.
- Entender qué tema estudiar primero.
- Practicar aunque su internet falle.
- Enterarse a tiempo de las becas a las que puede postular.

## La solución

| Necesidad del estudiante | Qué construí |
|---|---|
| «¿Me alcanza para mi carrera?» | Pronóstico del puntaje con un rango probable, comparado con los puntajes de ingreso de 12 carreras desde 2016 |
| «¿Qué estudio hoy?» | Mapa de 176 temas que señala dónde conviene practicar, plan según su horario y repaso de errores |
| «Quiero practicar con preguntas reales» | Simulador con 1003 preguntas de 13 exámenes, más 144 ejercicios propios, con solución paso a paso |
| «Mi internet es inestable» | Los exámenes quedan guardados en el equipo y el avance se envía cuando vuelve la conexión |
| «No sé a qué beca postular» | Despega: preguntas cortas que muestran qué becas revisar, con fechas, requisitos y web oficial |
| «Prefiero estudiar desde un chat» | Bot de WhatsApp que envía ejercicios y corrige la respuesta (en prueba) |

| Mapa de temas | Despega: becas |
|---|---|
| ![Mapa de temas con recomendaciones](docs/img/pantalla_mapa_temas.png) | ![Buscador de becas](docs/img/pantalla_despega.png) |

## Arquitectura

![Arquitectura de Cumbre](docs/img/arquitectura_cumbre.png)

Casi todo se calcula en el navegador y las páginas son estáticas. Solo el tutor y el bot ejecutan código en el servidor. Así la web responde rápido y cuida el plan gratuito. El avance de cada parte está en [Estado actual](#estado-actual).

| Capa | Tecnologías |
|---|---|
| **Web** | Next.js, React, TypeScript, modo sin conexión con service worker |
| **Datos** | PostgreSQL 17, 14 tablas con reglas por fila, 5 migraciones versionadas |
| **IA y modelado** | Regresión bayesiana, RAG con BM25, Amazon Bedrock |
| **Integraciones** | API de WhatsApp de Meta, calendario, Better Auth |
| **Publicación** | GitHub y AWS Amplify Gen 3, con 16 pruebas automáticas antes de publicar |

## Decisiones de producto

| Situación | Decisión | Qué se sacrifica |
|---|---|---|
| Sin presupuesto y con horas de base de datos limitadas | Calcular en el navegador y guardar una copia local | Los cambios hechos en otro equipo pueden tardar en verse |
| Pocos simulacros por estudiante | Regresión bayesiana, porque ARIMA y los árboles necesitan más historial | Rangos amplios al inicio |
| Material pequeño y con términos precisos | Buscar con BM25, sin pagar una base vectorial | Reconoce peor las preguntas escritas con otras palabras |
| Hay usuarios menores de edad | Pedir permiso de un adulto y filtrar las preguntas antes de la IA | Un paso más antes de usarla |
| Las fechas de becas cambian | Ocultarlas si pasan 30 días sin revisar | Requiere revisión semanal |

## Problemas reales que resolví

**La publicación fallaba en AWS.** Leí el registro y encontré que una versión del adaptador unía todas las rutas en una sola, demasiado larga. Fijé la versión anterior y la publicación volvió a funcionar.

**Los usuarios veían una versión antigua.** El navegador guardaba las páginas. Cambié la regla de caché y agregué un aviso cuando hay una versión nueva.

**El bot no respondía y no mostraba ningún error.** Agregué un registro del motivo, sin guardar mensajes ni números. Mostró que la firma no coincidía por una clave mal guardada. Al corregirla, el bot empezó a recibir mensajes y a conectar cuentas.

## Pronóstico del puntaje

Lo evalué con 20 000 estudiantes simulados (`python docs/evaluar_pronostico.py`):

| Método | Error absoluto medio |
|---|---|
| **Pronóstico bayesiano** | **7.4 puntos porcentuales** |
| Repetir el último simulacro | 10.0 puntos porcentuales |
| Promedio de todos los simulacros | 10.9 puntos porcentuales |

El intervalo del 80 % contuvo el resultado en el 78.1 % de los casos.

**Límite:** los datos son simulados y siguen supuestos parecidos a los del modelo, así que el resultado es optimista. Falta compararlo con puntajes reales.

## Tutor con IA

1. **Filtra** señales de crisis, contenido para adultos y pedidos de trampa.
2. **Quita** los correos, celulares y DNI que reconoce.
3. **Busca** entre 1110 fragmentos de temarios, reglamentos y bases.
4. **Responde** con esos fragmentos y cita la fuente. Sin una cita válida, no se presenta como verificada.
5. **Limita** el uso a 15 preguntas diarias por estudiante y 2500 al mes en total.

## Estado actual

| Componente | Estado |
|---|---|
| Web, simulador, pronóstico, plan, mapa de temas y becas | En línea |
| Bot de WhatsApp | Recibe mensajes reales y conecta cuentas. Falta resolver el envío de respuestas |
| Tutor con IA | Construido y probado con un modelo simulado. Falta que AWS habilite Bedrock en la cuenta |
| Soluciones de la UNASAM | Propuestas. Falta la revisión de un docente |
| Uso con estudiantes | Todavía no empieza el piloto |

**Siguiente paso:** un piloto con estudiantes de Áncash para medir si vuelven a practicar, si mejoran entre simulacros y qué tan cerca queda el pronóstico de su puntaje real.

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

## Autor

**Wilder Espinoza Luna**. Estudio el último año de Estadística en la Universidad Nacional Mayor de San Marcos. Me interesan los roles de ML Engineer y AI Engineer en los que pueda convertir datos y modelos en productos útiles.

[GitHub](https://github.com/wilder14-eslu) | [LinkedIn](https://www.linkedin.com/in/wilder-eslu)

---

Proyecto independiente, sin relación con la UNASAM ni con PRONABEC. Las claves de la UNASAM son propuestas y no oficiales. Las de Beca 18 son las publicadas por PRONABEC.
