// Cabeceras de seguridad. La CSP deja cargar scripts solo de Griyo y de
// Mercado Pago (el formulario de tarjeta), para que un script ajeno no pueda
// meterse en la página de pago. 'unsafe-inline' sigue porque Next.js inyecta
// scripts propios en línea; quitarlo exige nonces y render dinámico en todo el sitio.
const esDev = process.env.NODE_ENV !== "production";
const supabase = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const mercadoPago = "https://*.mercadopago.com https://*.mercadopago.cl https://*.mercadolibre.com https://*.mlstatic.com";
const vercelLive = "https://vercel.live";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${esDev ? " 'unsafe-eval'" : ""} ${mercadoPago} ${vercelLive}`,
  `style-src 'self' 'unsafe-inline' ${mercadoPago}`,
  "img-src 'self' data: blob: https:",
  `font-src 'self' data: ${mercadoPago}`,
  `connect-src 'self' ${supabase} ${supabase.replace(/^https:/, "wss:")} ${mercadoPago} ${vercelLive}${esDev ? " ws:" : ""}`,
  `frame-src ${mercadoPago} https://www.youtube-nocookie.com ${vercelLive}`,
  "media-src 'self' data: blob: https:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(esDev ? [] : ["upgrade-insecure-requests"]),
]
  .map((d) => d.replace(/\s+/g, " ").trim())
  .join("; ");

const cabecerasSeguridad = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "microphone=(self), camera=(self), geolocation=(), payment=()" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Identificador del deploy actual, para que el navegador pueda notar
  // cuando hay una version mas nueva sin tener que recargar a ciegas (ver
  // src/hooks/useActualizacionDisponible.ts + /api/version). Vercel pone
  // VERCEL_GIT_COMMIT_SHA solo; en local (sin ese valor) usamos la hora de
  // arranque, que alcanza para probarlo en dev.
  env: {
    NEXT_PUBLIC_BUILD_ID: process.env.VERCEL_GIT_COMMIT_SHA || `dev-${Date.now()}`,
  },
  // Enlaces cortos para compartir el webinar en redes: llevan a /webinar con
  // el origen ya marcado, para saber de dónde llega cada inscrito. Temporales
  // (307) para poder cambiar el destino en el próximo webinar.
  async headers() {
    return [{ source: "/:path*", headers: cabecerasSeguridad }];
  },
  async redirects() {
    const campania = "webinar-20dic";
    const cortos = [
      { ruta: "ig", source: "instagram", medium: "social" },
      { ruta: "fb", source: "facebook", medium: "social" },
      { ruta: "wa", source: "whatsapp", medium: "mensaje" },
    ];
    return cortos.map(({ ruta, source, medium }) => ({
      source: `/webinar/${ruta}`,
      destination: `/webinar?utm_source=${source}&utm_medium=${medium}&utm_campaign=${campania}`,
      permanent: false,
    }));
  },
};

module.exports = nextConfig;
