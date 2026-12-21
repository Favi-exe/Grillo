import type { Metadata } from "next";
import { PieDePagina } from "@/components/landing/Secciones";
import {
  AntesYDespues,
  BarraFija,
  DosFormas,
  BarraSuperior,
  CapituloCamino,
  CapituloGuia,
  CapituloLlamada,
  CapituloMiedos,
  CapituloMundo,
  CapituloRegreso,
  CierreInscripcion,
  Heroe,
  PasosInscripcion,
  PreguntasWebinar,
} from "@/components/webinar/Secciones";
import { WEBINAR } from "@/lib/webinar";

const TITULO = `Webinar gratuito: ${WEBINAR.titulo}`;
const DESCRIPCION =
  "Aprende con Cecilia, asistente social, a acompañar a tu mamá o papá mayor cuando no puedes estar a su lado, y a guardar su historia. Gratis y online.";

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

export default function PaginaWebinar() {
  return (
    <>
      <BarraSuperior />
      <main>
        <Heroe />
        <PasosInscripcion />
        <CapituloMundo />
        <DosFormas />
        <CapituloLlamada />
        <CapituloMiedos />
        <AntesYDespues />
        <CapituloGuia />
        <CapituloCamino />
        <CapituloRegreso />
        <CierreInscripcion />
        <PreguntasWebinar />
      </main>
      <PieDePagina avisoMeta />
      <BarraFija texto="Reservar mi cupo gratis" />
    </>
  );
}
