# Cumbre: preparación gratuita para la admisión universitaria en Áncash

**Aplicación en línea:** [plataforma-admision.amplify.app](https://plataforma-admision.amplify.app/)

Cumbre ayuda a estudiantes de Áncash (Perú) a prepararse para el examen de admisión de la Universidad Nacional Santiago Antúnez de Mayolo (UNASAM) y para Beca 18. Combina un simulador con preguntas reales, un pronóstico bayesiano del puntaje, un tutor con recuperación de documentos (RAG) y un bot de WhatsApp.

Es un producto completo hecho con una restricción fuerte: **costo de operación S/ 0**.

![Pantalla de inicio de Cumbre](docs/img/pantalla_inicio.png)

## Resumen técnico

| Área | Qué construí |
|---|---|
| **Modelado** | Pronóstico con regresión lineal bayesiana sobre el logit de aciertos, con intervalo de predicción |
| **IA generativa** | Tutor RAG: búsqueda BM25 sobre 1110 fragmentos, filtros de entrada, citas y topes de gasto |
| **Datos** | 580 preguntas de 8 exámenes, con curso, tema y dificultad, y puntajes de ingreso de 12 carreras desde 2016 |
| **Backend** | 14 tablas en PostgreSQL con reglas por fila, migraciones versionadas y webhook con firma verificada |
| **Producto** | Web con modo sin conexión, plan de estudio, repaso espaciado y práctica por WhatsApp |
| **Calidad** | 14 pruebas automáticas que corren antes de cada publicación. Si una falla, no se publica |
| **Despliegue** | Publicación continua desde GitHub a AWS Amplify Gen 3, con producción y vista previa |

**Tecnologías:** TypeScript, Python, Next.js, React, PostgreSQL, AWS Amplify, Amazon Bedrock, API de WhatsApp de Meta.

## Arquitectura

![Diagrama de arquitectura](docs/img/arquitectura.png)

Las páginas son estáticas y el navegador guarda el avance directamente en la base de datos. Solo el tutor y el bot ejecutan código en el servidor. La línea punteada es una conexión programada que todavía no está activa.

## Pronóstico del puntaje

**Problema:** estimar cuánto obtendría un estudiante en el examen real cuando solo ha rendido unos pocos simulacros de distinto tamaño.

**Decisión:** ARIMA y los modelos de árboles necesitan más historial del que tiene cada estudiante. Usé una regresión bayesiana que da más peso a los simulacros largos y limita la tendencia cuando hay pocos datos.

**Evaluación con 20 000 estudiantes simulados** (`python docs/evaluar_pronostico.py`):

| Método | Error absoluto medio |
|---|---|
| **Pronóstico bayesiano** | **7.4 puntos porcentuales** |
| Repetir el último simulacro | 10.0 puntos porcentuales |
| Promedio de todos los simulacros | 10.9 puntos porcentuales |

El intervalo del 80 % contuvo el resultado en el 78.1 % de los casos.

**Límite de esta evaluación:** los datos son simulados y siguen supuestos parecidos a los del modelo, así que el resultado es optimista. Falta comparar con puntajes de estudiantes reales.

## Tutor con IA

El recorrido de cada pregunta es:

1. **Filtrar:** detecta señales de crisis, contenido para adultos y pedidos de trampa. Una señal de crisis recibe ayuda directa y no llega al modelo.
2. **Proteger:** quita los correos, celulares y DNI que reconoce.
3. **Recuperar:** busca los fragmentos más cercanos con BM25, en memoria y sin base vectorial.
4. **Generar:** Amazon Nova 2 Lite responde con esos fragmentos y cita la fuente.
5. **Validar:** si la respuesta no cita una fuente válida, no se presenta como verificada.
6. **Limitar:** 15 preguntas diarias por estudiante, 2500 al mes en total y fecha de apagado automático.

**Por qué BM25 y no embeddings:** el material es pequeño y usa términos precisos, como nombres de temas y artículos del reglamento. BM25 evita el costo de generar vectores y mantener otra base de datos. Para evaluar un cambio a búsqueda híbrida falta un conjunto de preguntas etiquetadas.

## Decisiones de ingeniería

| Situación | Decisión | Qué se sacrifica |
|---|---|---|
| La base gratuita tiene horas limitadas | Páginas estáticas y copia local del avance | Los datos de otro equipo pueden tardar en verse |
| Hay estudiantes menores de edad | Elegí un proveedor de IA sin edad mínima en los términos que revisé, y pido permiso de un adulto | Menos modelos disponibles |
| El bot recibe mensajes de internet | Firma HMAC, vinculación con código de un solo uso y control de mensajes repetidos | Un paso más al conectarse |
| Un error no debe llegar a los estudiantes | Las pruebas corren dentro de la compilación de Amplify, sin otro servicio | La publicación tarda unos segundos más |
| Internet inestable | Exámenes guardados en el equipo y envío posterior de resultados | Más espacio usado en el celular |

## Estado del proyecto

| Componente | Estado |
|---|---|
| Simulador, plan, progreso, biblioteca y pronóstico | Construido |
| Mapa de temas: qué domina cada estudiante y qué le conviene practicar | Construido |
| Despega: becas con requisitos, fechas y fuente oficial | Construido. Las fechas se revisan a mano cada semana |
| Bot de WhatsApp | Probado con un servicio simulado. Webhook aceptado por Meta. Falta la prueba con usuarios reales |
| Tutor con IA | Probado con un modelo simulado. Falta activar Amazon Bedrock y medir la calidad de las respuestas |
| Revisión de soluciones por un docente | Pendiente |

**Siguiente etapa:** piloto con estudiantes de Áncash, evaluación del tutor con preguntas etiquetadas y calibración del pronóstico con resultados reales.

## Dónde mirar el código

| Archivo | Contenido |
|---|---|
| [`lib/stats.ts`](lib/stats.ts) | Modelo de pronóstico |
| [`server/search.ts`](server/search.ts) | Índice y búsqueda BM25 |
| [`server/guard.ts`](server/guard.ts) | Filtros de seguridad |
| [`server/tutor.ts`](server/tutor.ts) | Armado de la consulta y validación de citas |
| [`server/whatsapp.ts`](server/whatsapp.ts) | Lógica del bot |
| [`lib/review.ts`](lib/review.ts) | Repaso espaciado |
| [`lib/topics.ts`](lib/topics.ts) | Estado de cada tema y recomendación |
| [`tests/`](tests) | Pruebas de lógica, datos y seguridad |
| [`migrations/`](migrations) | Esquema y reglas de acceso |
| [`docs/Cumbre_Arquitectura.ipynb`](docs/Cumbre_Arquitectura.ipynb) | Arquitectura y análisis de datos |

## Ejecutarlo

```bash
npm install
npm run dev
```

Abre `http://localhost:3000`. Sin servidor funciona en modo de prueba y guarda los datos en el navegador. La configuración completa está en [LEEME.md](LEEME.md).

## Autor

**Wilder Espinoza Luna**, estudiante del último año de Estadística en la Universidad Nacional Mayor de San Marcos. Me interesan los roles de ML Engineer y AI Engineer.

[GitHub](https://github.com/wilder14-eslu) | [LinkedIn](https://www.linkedin.com/in/wilder-eslu)

---

Proyecto independiente, sin relación con la UNASAM ni con PRONABEC. Las claves de la UNASAM son propuestas y no oficiales. Las de Beca 18 son las publicadas por PRONABEC.
