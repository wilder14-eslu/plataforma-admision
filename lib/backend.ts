import { createClient } from "@aws-amplifygen3/backend-client-js";

const url = process.env.AMPLIFY_BACKEND_URL ?? "", key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ?? "";

/** Sin estas variables la web funciona en modo de prueba y guarda todo en el navegador. */
export const hasBackend = Boolean(url && key);

let client: ReturnType<typeof createClient> | undefined;
export function backend() {
  client ??= createClient(url, key, { auth: { locale: "es" } });
  return client;
}
