import { createClient } from "@aws-amplifygen3/backend-client-js";

const url = process.env.AMPLIFY_BACKEND_URL ?? "", key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ?? "";

/** Sin estas variables la web funciona en modo de prueba y guarda todo en el navegador. */
export const hasBackend = Boolean(url && key);

let client: ReturnType<typeof createClient> | undefined;
export function backend() {
  client ??= createClient(url, key, { auth: { locale: "es" } });
  return client;
}

let awake = false;
/** La base duerme tras 5 minutos sin uso y despertarla tarda unos segundos. Se llama cuando alguien empieza a escribir
 *  su correo, para que esté lista al ingresar. Va sin sesión: las reglas por fila no devuelven nada. */
export function wake() {
  if (awake || !hasBackend) return;
  awake = true;
  void fetch(`${url.replace(/\/$/, "")}/rest/perfil?select=nombre&limit=1`, { headers: { apikey: key }, credentials: "omit" }).catch(() => { awake = false; });
}
