import type { Metadata } from "next";
import { SITE } from "@/lib/site";
export const metadata: Metadata = { title: "Política de privacidad" };
export default function Privacy() {
  return <article className="legal"><h1>Política de privacidad</h1><p className="mut" style={{ marginTop: 10 }}>Versión del {SITE.consentVersion.split("-").reverse().join("/")}. Se rige por la Ley 29733 y su reglamento, el Decreto Supremo 016-2024-JUS.</p>
    <h2>Quién responde por tus datos</h2><p>{SITE.owner}, con domicilio en {SITE.address}. Correo: {SITE.email}.</p>
    <h2>Qué guardamos</h2><p>Correo y contraseña cifrada para que ingreses. El nombre que escribas, tu meta y carrera. Tus simulacros, plan, prácticas programadas, notas, consultas al tutor (solo la fecha), preguntas favoritas y avisos de error. Si usas la calculadora de Beca 18 y no la borras: clasificación socioeconómica, puestos o promedio y departamento.</p><p>No pedimos DNI, dirección, teléfono ni fotos.</p>
    <h2>Tutor con inteligencia artificial</h2><p>Es opcional. Si lo usas, tu pregunta y las dos anteriores se envían a un modelo de Amazon Web Services, en Estados Unidos, para redactar la respuesta. No enviamos tu nombre ni tu correo, y quitamos los celulares y DNI que reconozcamos. No guardamos la pregunta ni la respuesta: solo la fecha de uso y el permiso que marcaste. AWS declara que no entrena modelos con ese contenido. Si eres menor de 18 años, necesitas permiso de tu madre, padre o tutor. La IA puede equivocarse y no decide nada sobre ti.</p>
    <h2>Para qué</h2><p>Para que ingreses, guardar tu avance y calcular tu pronóstico y tu plan. El pronóstico es un cálculo automático que solo ves tú: no decide nada sobre ti. No vendemos datos ni mostramos publicidad.</p>
    <h2>Qué es obligatorio</h2><p>El correo, la contraseña, un nombre (puede ser un apodo) y tu meta. Sin eso no hay cuenta. La calculadora de Beca 18 y las notas son opcionales.</p>
    <h2>Quién más los recibe</h2><p>Amazon Web Services, que aloja la web y la base de datos en servidores fuera del Perú. Si se activa la medición de visitas, Cloudflare recibe datos técnicos de la página, sin tu nombre ni correo.</p>
    <h2>Cuánto tiempo</h2><p>Mientras tengas la cuenta. Las copias de seguridad se reemplazan cada mes.</p>
    <h2>Edad</h2><p>Desde los 14 años puedes aceptar esta política por tu cuenta. Si tienes menos, debe aceptarla y crear la cuenta tu madre, padre o tutor.</p>
    <h2>Tus derechos</h2><p>En Mi cuenta puedes corregir tu nombre y tu meta, y borrar tus datos. También puedes pedir por correo una copia de tus datos (respuesta en 20 días hábiles) o que se corrijan, se eliminen o dejen de usarse (10 días hábiles). Si no estás conforme, puedes acudir a la Autoridad Nacional de Protección de Datos Personales.</p>
    <h2>En tu equipo</h2><p>Tu navegador guarda la sesión y una copia de tu avance para abrir rápido y sin internet. Se borra al cerrar sesión, salvo los resultados que aún no se hayan enviado. Ciérrala siempre si usas una computadora compartida.</p>
  </article>;
}
