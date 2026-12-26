import type { NextConfig } from "next";

const backend = process.env.AMPLIFY_BACKEND_URL ?? "";
const analytics = process.env.NEXT_PUBLIC_CF_ANALYTICS ? " https://static.cloudflareinsights.com" : "";
const report = process.env.NEXT_PUBLIC_CF_ANALYTICS ? " https://cloudflareinsights.com" : "";

// Las páginas son estáticas, por eso los scripts en línea de Next necesitan 'unsafe-inline' (un nonce obligaría a
// generar cada página en el servidor). Lo compensa que la web no inserta HTML de nadie: todo el texto pasa por React.
const csp = [
  "default-src 'self'", `script-src 'self' 'unsafe-inline'${analytics}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data:", "font-src 'self'",
  `connect-src 'self' ${backend}${report}`.trim(), "worker-src 'self'", "manifest-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
].join("; ");

const security = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const PAGES = ["/", "/probar", "/simulador", "/diario", "/whatsapp", "/despega", "/plan", "/progreso", "/puntajes", "/biblioteca", "/asistente", "/cuenta", "/privacidad", "/restablecer"];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Amplify entrega estos dos valores en cada despliegue. Son públicos:
  // la privacidad la dan las reglas por fila de la base, no esta clave.
  env: { AMPLIFY_BACKEND_URL: backend, AMPLIFY_BACKEND_PUBLISHABLE_KEY: process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ?? "" },
  async headers() {
    if (process.env.NODE_ENV !== "production") return [];
    return [
      { source: "/:path*", headers: security },
      // Amplify deja guardar cada página una hora. Con no-cache el navegador pregunta si cambió, y al publicar todos ven lo nuevo.
      ...PAGES.map((source) => ({ source, headers: [{ key: "Cache-Control", value: "public, no-cache" }] })),
      // Una captura nunca cambia: si se corrige, se guarda con otro nombre. Así se descarga una sola vez.
      { source: "/capturas/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/pdf/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
      { source: "/datos/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
    ];
  },
};

export default nextConfig;
