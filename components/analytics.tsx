import Script from "next/script";

// Cloudflare Web Analytics: visitas y velocidad. Solo se activa si existe NEXT_PUBLIC_CF_ANALYTICS.
export function Analytics() {
  const token = process.env.NEXT_PUBLIC_CF_ANALYTICS;
  if (!token) return null;
  return <Script src="https://static.cloudflareinsights.com/beacon.min.js" strategy="afterInteractive" data-cf-beacon={JSON.stringify({ token })} />;
}
