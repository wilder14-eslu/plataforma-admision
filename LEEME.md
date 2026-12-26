# Cumbre: admisión UNASAM (Área A) y Beca 18

Web en Next.js para AWS Amplify Gen 3 (plan Basic, S/ 0). Las páginas son estáticas y solo el tutor usa servidor; el navegador habla con la base mediante la API de datos de Amplify y las reglas por fila separan a cada alumno.

## Probarla en tu PC, sin AWS

Necesitas Node.js 22.12 o posterior (Amplify pide 24).

    npm install
    npm run dev

Abre http://localhost:3000. Sin servidor funciona en modo de prueba: basta un correo y todo se guarda en el navegador.

## Dónde está cada cosa

| Carpeta | Contenido |
|---|---|
| `app/` | Páginas: inicio, simulador, plan, progreso, biblioteca, asistente, diario (práctica programada con el bot), cuenta, privacidad, restablecer |
| `components/` | Ingreso, examen, reporte, calculadora de Beca 18 |
| `lib/` | Pronóstico, plan, banco de preguntas, repaso espaciado, asistente, guardado de datos |
| `server/` | Tutor con IA: buscador, filtros y material. No llega al navegador |
| `tests/` | Pruebas automáticas |
| `migrations/` | Tablas y reglas de acceso (SQL) |
| `public/` | Capturas, datos de exámenes y solucionarios en PDF |
| `amplify.jsonc` | Configuración de Amplify: compilación y cuentas |

## Subirla a GitHub (repositorio privado)

    git init -b main
    git add .
    git commit -m "Primera versión de la plataforma"
    git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
    git push -u origin main

## Al conectar con Amplify

1. Ingresa con `aws login` y crea la app con `aws amplifygen3 create`. Si ofrece reemplazar `amplify.jsonc`, conserva el bloque `backend.auth` de este archivo.
2. Prueba primero en `preview`: `aws amplifygen3 deploy`. Después, `aws amplifygen3 deploy --env production`.
3. Revisa las reglas de la base: `aws amplifygen3 db lint --env preview --level error`.
4. Crea una cuenta con tu correo: entra al instante, sin enlace de confirmación (`requireEmailVerification` en `amplify.jsonc`). Prueba también "Olvidé mi contraseña" y revisa que llegue el correo. El remitente compartido envía unos 100 correos por día.

Nunca guardes claves de AWS en este proyecto ni las envíes por chat.

## Antes de publicar

- Completa `owner`, `address` y `email` en `lib/site.ts`. La política de privacidad los muestra y la ley los pide. Ahí también se cambia el nombre de la web.
- Haz revisar `app/privacidad/page.tsx`, inscribe el banco de datos personales y comunica el flujo transfronterizo (los servidores están fuera del Perú).
- Activa la verificación en dos pasos en tu cuenta principal de AWS y en GitHub.

## Cómo rinde el plan gratuito

- **Base de datos:** duerme tras 5 minutos sin uso y tiene 100 horas de cómputo al mes. Por eso la web abre con una copia guardada en el equipo (`FRESH` en `components/session.tsx`, 6 horas) y solo llama a la base al ingresar, al guardar o al actualizar.
- **Solicitudes:** un millón al mes. Las capturas se guardan un año en el navegador (si corriges una, cámbiale el nombre) y los enlaces no se precargan.
- **Espacio:** cada alumno tiene un máximo de filas por tabla (`migrations/20261225190000...`).
- Revisa el uso cada semana con `aws amplifygen3 app get --app plataforma-admision`.

## Tutor con IA (opcional)

Usa Amazon Bedrock y gasta los créditos de la cuenta. Si no lo conectas, el asistente funciona igual, sin IA.

1. Después del primer despliegue, conéctalo a un solo modelo (cambia CUENTA por tu número de cuenta):

       aws amplifygen3 integration connect bedrock --name tutor --app plataforma-admision --arn arn:aws:bedrock:us-east-1:CUENTA:inference-profile/us.amazon.nova-2-lite-v1:0 --env preview

2. Vuelve a desplegar: `aws amplifygen3 deploy`. Para la versión final, repite los dos pasos con `--env production`.

- **Topes:** 15 preguntas por alumno al día y 2500 al mes entre todos (`migrations/20261225210000_consulta_tutor.sql`).
- **Fecha límite:** se apaga solo después del 12/03/2027 (`LAST_DAY` en `server/tutor.ts`), antes de que venza el plan gratuito.
- **Material:** `server/corpus.json` reúne resoluciones, temarios, el reglamento de UNASAM y las bases de Beca 18.

## Bot de WhatsApp (opcional)

Usa la API oficial de Meta. Sin tarjeta en Meta no puede cobrar: al llegar a 1000 respuestas en el mes deja de enviar.

1. Guarda tres secretos en AWS (cada comando pide el valor sin mostrarlo). Repite con el entorno que uses:

       aws amplifygen3 var set WA_TOKEN --secret --env production
       aws amplifygen3 var set WA_APP_SECRET --secret --env production
       aws amplifygen3 var set WA_VERIFY_TOKEN --secret --env production

2. Vuelve a publicar. En Meta, webhook: `https://TU-DIRECCION/api/whatsapp` y el mismo WA_VERIFY_TOKEN. Suscribe el campo `messages`.
3. Meta solo entrega mensajes reales si la app está publicada, y para publicarla pide la política de privacidad.

- El número y su identificador están en `lib/site.ts`. Con un número propio, pon `whatsappTest: false`.
- Las imágenes de `public/wa/` son copias en PNG: WhatsApp no muestra WebP como foto. Si corriges una captura, vuelve a generar la copia.

## Pruebas automáticas

    npm test

Amplify las ejecuta antes de publicar (`npm run publicar`, en `amplify.jsonc`). Si una falla, la publicación sale FAILED y la web sigue con la versión anterior. Revisan:

- Puntaje, pronóstico, repaso espaciado, mapa de temas, respuestas del bot y filtros del tutor.
- Que cada pregunta tenga clave, solución e imagen, y que cada beca tenga su web oficial.
- Que cada tabla tenga reglas por fila y que no haya claves escritas en el código.

## Copia de seguridad

El comando y los cuidados están en `ANTES_DE_ABRIR.md`, junto con la prueba con alumnos, el registro de datos personales y lo que hay que decidir antes de que venza el plan gratuito.

## Ejercicios de práctica

`public/datos/unasam-practica.json` tiene 144 ejercicios propios para temas con una o dos preguntas. No salieron en un examen: la web lo dice, no entran en simulacros y no cambian el peso de los temas en el plan. Sus números van de 19001 en adelante; la base solo acepta hasta 20000.

## Al lanzar

- **Cloudflare Web Analytics:** pon el código del sitio en la variable `NEXT_PUBLIC_CF_ANALYTICS`. Falta probarlo con un sitio real.
- **UptimeRobot:** monitor HTTP cada 5 minutos hacia la portada.

## Sumar un examen

1. Capturas en `public/capturas/<examen>/` y datos en `public/datos/<examen>.json`, con la forma de los actuales.
2. Una entrada en `public/datos/indice.json`.
3. El PDF en `public/pdf/` y una línea en `lib/library.ts`.

## Despega: becas

Los datos están en `lib/becas.ts`. **Revísalos cada semana** en la web oficial de cada beca:

- Si nada cambió, actualiza solo `checked` con la fecha del día.
- Si cambió algo, corrige `opens`, `closes`, `dates` y los requisitos (`who` y `fit`).
- Pasados 30 días sin revisar, la web oculta las fechas y pide confirmarlas en la página oficial.

La página es pública (`OPEN` en `components/shell.tsx`) y las respuestas de "¿A qué puedo postular?" no se guardan.
