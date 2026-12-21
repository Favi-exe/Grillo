import type { Metadata } from "next";
import {
  AsiSeVe,
  CierreYContacto,
  ComoFunciona,
  FranjaConfianza,
  Funciones,
  Heroe,
  LegadoVivo,
  Navegacion,
  PieDePagina,
  PreguntasFrecuentes,
  Privacidad,
  Problema,
} from "@/components/landing/Secciones";

const TITULO = "Griyo — compañía cada día para tu familiar mayor, tranquilidad para ti";
const DESCRIPCION =
  "Griyo conversa por voz con tu mamá o tu papá, le recuerda sus remedios y citas, guarda sus historias en un libro y te avisa cuando nota que algo cambia. Funciona desde el navegador.";

export const metadata: Metadata = {
  title: TITULO,
  description: DESCRIPCION,
  openGraph: {
    title: TITULO,
    description: DESCRIPCION,
    siteName: "Griyo",
    locale: "es_CL",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Griyo, el grillo que acompaña" }],
  },
  twitter: { card: "summary_large_image", title: TITULO, description: DESCRIPCION, images: ["/og.png"] },
};

export default function PaginaDeInicio() {
  return (
    <>
      <a
        href="#contenido"
        className="sr-only z-50 rounded-full bg-white px-4 py-2 font-semibold text-dusk-800 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Saltar al contenido
      </a>
      <Navegacion />
      <main id="contenido">
        <Heroe />
        <FranjaConfianza />
        <Problema />
        <ComoFunciona />
        <Funciones />
        <AsiSeVe />
        <LegadoVivo />
        <Privacidad />
        <PreguntasFrecuentes />
        <CierreYContacto />
      </main>
      <PieDePagina />
    </>
  );
}
