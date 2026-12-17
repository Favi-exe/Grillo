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
