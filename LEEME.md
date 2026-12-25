# Cumbre: admisión UNASAM (Área A) y Beca 18

Web en Next.js para AWS Amplify Gen 3 (plan Basic, S/ 0). Todas las páginas son estáticas; el navegador habla con la base mediante la API de datos de Amplify y las reglas por fila separan a cada alumno.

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
4. Crea una cuenta con tu correo y confirma que llega el enlace. El remitente compartido envía unos 100 correos por día.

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

## Copia de seguridad

Saca una copia semanal de la base y guárdala fuera de OneDrive compartido. Borra las de más de un mes: así lo promete la política de privacidad.

## Al lanzar

- **Cloudflare Web Analytics:** pon el código del sitio en la variable `NEXT_PUBLIC_CF_ANALYTICS`. Falta probarlo con un sitio real.
- **UptimeRobot:** monitor HTTP cada 5 minutos hacia la portada.

## Sumar un examen

1. Capturas en `public/capturas/<examen>/` y datos en `public/datos/<examen>.json`, con la forma de los actuales.
2. Una entrada en `public/datos/indice.json`.
3. El PDF en `public/pdf/` y una línea en `lib/library.ts`.
