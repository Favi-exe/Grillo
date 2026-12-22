import type { MetadataRoute } from "next";

// Hace que Griyo se pueda agregar a la pantalla de inicio. En iPhone es la única
// forma de recibir los avisos. Sin start_url a propósito: el ícono abre la
// pantalla desde la que se agregó (/abuelo o /familia), no la portada.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Griyo",
    short_name: "Griyo",
    description: "Tu compañía de cada día",
    lang: "es",
    display: "standalone",
    background_color: "#FBF1E6",
    theme_color: "#FBF1E6",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
