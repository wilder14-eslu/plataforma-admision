// Permite abrir la web y practicar sin internet, y evita descargar dos veces lo mismo.
const SHELL = "cumbre-paginas-12", STATIC = "cumbre-fijos-1", IMAGES = "cumbre-capturas-3", DATA = "cumbre-datos-7", KEEP = [SHELL, STATIC, IMAGES, DATA];
const PAGES = ["/", "/probar", "/simulador", "/plan", "/progreso", "/biblioteca", "/puntajes", "/diario", "/despega"];

self.addEventListener("install", (e) => { e.waitUntil(caches.open(SHELL).then((c) => c.addAll(PAGES.map((p) => new Request(p, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("cumbre-") && !KEEP.includes(x)).map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});

async function cacheFirst(name, req) {
  const c = await caches.open(name), hit = await c.match(req); if (hit) return hit;
  const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r;
}
/** Usa la copia guardada si tiene menos de un día; si no, pide una nueva y cae en la copia si no hay red. */
async function dayFresh(name, req) {
  const c = await caches.open(name), hit = await c.match(req);
  if (hit && Date.now() - new Date(hit.headers.get("date") ?? 0).getTime() < 864e5) return hit;
  try { const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; } catch (e) { if (hit) return hit; throw e; }
}
/** Pregunta siempre al servidor si hay una versión nueva. Sin red usa la copia guardada. */
async function page(req, path) {
  const c = await caches.open(SHELL);
  try {
    const r = await fetch(req.url, { cache: "no-cache" }); if (r.redirected) return Response.redirect(r.url);
    if (r.ok) c.put(path, r.clone()); return r;
  } catch (e) { const hit = (await c.match(path)) ?? (await c.match("/")); if (hit) return hit; throw e; }
}
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (e.request.mode === "navigate") { if (!u.pathname.includes(".")) e.respondWith(page(e.request, u.pathname)); return; }
  if (u.pathname.startsWith("/_next/static/")) e.respondWith(cacheFirst(STATIC, e.request));
  else if (u.pathname.startsWith("/capturas/") || u.pathname.startsWith("/katex/")) e.respondWith(cacheFirst(IMAGES, e.request));
  else if (u.pathname.startsWith("/datos/")) e.respondWith(dayFresh(DATA, e.request));
});
