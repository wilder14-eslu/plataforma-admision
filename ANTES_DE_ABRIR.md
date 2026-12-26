# Antes de abrir la web a los alumnos

Tareas que solo puedes hacer tú. Marca cada una al terminar.

Los comandos de los puntos 2 y 4 necesitan **Docker Desktop abierto** y haber entrado antes con `aws login`.

## 1. Un profesor revisa las claves

- [ ] 27 preguntas que tenían clave dudosa. La IA resolvió 15 y cambió 12 por otras similares, porque la original admitía más de una respuesta. Un docente debería confirmarlas: la lista está en la hoja "Claves por revisar".
- [ ] Una muestra de 30 preguntas cualquiera, para ver si aparece algún error.

Las claves de UNASAM son propuestas, no oficiales. Mientras una siga dudosa, la web avisa y no la cuenta en el puntaje. Para corregir una: en `public/datos/<examen>.json` cambia `clave`, pon `claveDudosa` en `false` y ajusta `solucion`.

## 2. Prueba con cinco alumnos

Mensaje para enviarles:

> Hola. Estoy terminando una web gratuita para prepararse para la UNASAM y Beca 18. ¿Me ayudas a probarla 20 minutos desde tu celular? Entra a https://plataforma-admision.amplify.app/probar y haz las 10 preguntas. Luego crea tu cuenta y practica un tema que te cueste. No te voy a explicar nada a propósito: si algo no se entiende, el problema es de la web, no tuyo.

Mira sin ayudar y anota:

- [ ] ¿Empezó solo, en menos de un minuto?
- [ ] ¿Dónde se detuvo o preguntó qué hacer?
- [ ] ¿Leyó bien las fórmulas, las figuras y las lecturas?
- [ ] ¿Entendió su puntaje y la solución?
- [ ] ¿Encontró cómo practicar un tema?
- [ ] Al final: ¿la usarías esta semana? ¿Qué le quitarías?

Si dos alumnos se traban en lo mismo, se corrige antes de abrir. Si alguno es menor de 14 años, su madre, padre o tutor crea la cuenta.

Los avisos de error que envíen quedan en la tabla `reporte_error`. Para verlos:

```powershell
aws amplifygen3 db query --env production "select fec_creacion, id_pregunta, detalle from public.reporte_error where not atendido order by fec_creacion desc"
```

## 3. Correo para recuperar la contraseña

El flujo ya se probó en un servidor de prueba: el enlace abre, la clave cambia, la anterior deja de servir. Falta comprobar que el correo real llegue.

- [ ] En la web publicada, cierra sesión y toca "Olvidé mi contraseña".
- [ ] Escribe tu correo y espera hasta 5 minutos. Mira también en spam.
- [ ] Repite con un correo de Gmail y otro de Outlook: son los que más usan los alumnos.

## 4. Copia de seguridad

Una vez por semana, en PowerShell, dentro de la carpeta del proyecto. La carpeta `copias/` no se sube a GitHub. Si no usas Docker, instala el cliente de PostgreSQL 17 y agrega `--pg-dump` con la ruta de `pg_dump.exe`.

```powershell
mkdir copias -Force
aws amplifygen3 db dump --env production --output-file "copias/base-$(Get-Date -Format yyyy-MM-dd).sql"
```

- [ ] Abre el archivo y busca `perfil` y `simulacro`: deben estar.
- [ ] Guárdalo en una memoria USB. Tiene datos de alumnos: no lo envíes por chat ni lo pongas en una carpeta compartida.
- [ ] Borra las copias de más de un mes, como promete la política de privacidad.

**Esta copia no trae las cuentas** (correo y contraseña), solo los avances. Si se perdiera la cuenta de AWS, los alumnos tendrían que registrarse otra vez. El plan gratuito tampoco permite volver la base a una fecha anterior.

Guía oficial: https://docs.aws.amazon.com/amplify/latest/userguide/backend-backups.html

## 5. Banco de datos personales

Es obligatorio, también para personas naturales. Es virtual, gratuito y de aprobación automática.

- [ ] Entra a https://www.gob.pe/8060-inscribir-banco-de-datos-en-el-registro-nacional-de-proteccion-de-datos-personales y sigue el enlace al sistema SIPDP.
- [ ] Guarda la constancia y el código.

Respuestas para el formulario (confirma los campos exactos al llenarlo):

| Campo | Qué poner |
|---|---|
| Titular | Wilder Espinoza Luna, persona natural |
| Nombre del banco | Usuarios de la web Cumbre |
| Finalidad | Dar acceso a una web educativa gratuita, guardar el avance del alumno y calcular su plan de estudio |
| Datos | Correo, nombre o apodo, meta, carrera, resultados de simulacros, notas y plan. Opcionales: datos de la calculadora de Beca 18 (clasificación socioeconómica, puesto o promedio, departamento) y número de WhatsApp |
| Titulares de los datos | Postulantes, incluidos menores desde 14 años |
| Cómo se obtienen | El propio usuario los escribe en la web |
| Dónde se guardan | Amazon Web Services, Virginia, Estados Unidos |
| Flujo fuera del Perú | Sí: Amazon Web Services. Meta, solo si el alumno conecta WhatsApp |
| Seguridad | Conexión cifrada, contraseña cifrada, cada alumno ve solo sus filas, copia semanal |

Consultas: registropdp@minjus.gob.pe. No soy abogado: si tienes dudas, consúltalo con uno.

## 6. Decidir en febrero qué hacer con AWS

Son dos planes distintos:

- **Amplify Basic** (la web, la base y las cuentas): cuesta 0 y no tiene fecha de fin. Si pasas el límite del mes, se pausa hasta el mes siguiente; no cobra. Precios: https://aws.amazon.com/amplify/pricing/
- **La cuenta de AWS**: su plan gratuito termina el **19/03/2027**, o antes si se acaban los créditos. Ese día AWS cierra la cuenta y la web deja de abrir. Guarda los datos 90 días y luego los borra.

| Opción | Qué pasa | Costo |
|---|---|---|
| Pasar la cuenta al plan de pago y quedarse en Amplify Basic (recomendada) | Todo sigue igual | 0 por Amplify. Los demás servicios sí cobran: el tutor con IA (Bedrock) debe quedar apagado |
| Mudar la web a otro servicio gratuito | Hay que mover la base y los alumnos se registran otra vez | Ninguno, pero toma varios días |
| Dejar la web sin cuentas | Los simulacros siguen y el avance queda solo en cada celular | Ninguno |

Antes de cambiar de plan: confirma en la consola que Amplify dice "Basic", desconecta Bedrock (`aws amplifygen3 integration disconnect --name tutor --app plataforma-admision --env production` y un despliegue nuevo) y crea una alerta de presupuesto de US$ 1 en Billing.

- [ ] 1 de febrero: mira cuántos créditos quedan en Billing.
- [ ] 15 de febrero: decide. El examen se calcula para fines de febrero, así que no hagas una mudanza esa semana.
- [ ] 10 de marzo: última copia de seguridad.
