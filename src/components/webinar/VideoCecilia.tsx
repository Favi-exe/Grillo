"use client";

import { useEffect, useRef, useState } from "react";
import GriyoMascota from "@/components/ilustraciones/GriyoMascota";
import { PlayIcon, VolumeIcon } from "@/components/icons";

interface Props {
  mp4: string | null;
  youtubeId: string | null;
  poster: string | null;
  subtitulos: string | null;
  titulo: string;
}

/**
 * Video de bienvenida de Cecilia. Parte solo apenas se abre la página.
 * Los navegadores solo permiten que un video parta solo si va SIN sonido, así
 * que arranca silenciado y un botón grande ("Toca para escuchar") lo vuelve a
 * poner desde el principio con sonido. Si la persona pidió menos movimiento en
 * su dispositivo, no parte solo: espera a que le den play.
 */
export default function VideoCecilia({ mp4, youtubeId, poster, subtitulos, titulo }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [sinSonido, setSinSonido] = useState(true);
  const [pausadoPorMovimiento, setPausadoPorMovimiento] = useState(false);
  const [origen, setOrigen] = useState("");

  useEffect(() => {
    setOrigen(window.location.origin);
    setPausadoPorMovimiento(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || pausadoPorMovimiento) return;
    v.muted = true;
    v.play().catch(() => {
      // El navegador bloqueó el inicio automático: queda el botón para darle play.
      setPausadoPorMovimiento(true);
    });
  }, [mp4, pausadoPorMovimiento]);

  function activarSonido() {
    const v = videoRef.current;
    if (v) {
      v.muted = false;
      v.currentTime = 0;
      v.controls = true;
      void v.play();
    } else if (iframeRef.current?.contentWindow) {
      const orden = (func: string, args: unknown[] = []) =>
        iframeRef.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "*");
      orden("unMute");
      orden("seekTo", [0, true]);
      orden("playVideo");
    }
    setSinSonido(false);
    setPausadoPorMovimiento(false);
  }

  const hayVideo = Boolean(mp4 || youtubeId);

  return (
    <div className="relative overflow-hidden rounded-4xl bg-dusk-900 shadow-warm-lg ring-1 ring-dusk-700">
      <div className="relative aspect-video w-full">
        {mp4 && (
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover"
            src={mp4}
            poster={poster ?? undefined}
            autoPlay={!pausadoPorMovimiento}
            muted
            playsInline
            preload="auto"
            aria-label={titulo}
            onEnded={() => setSinSonido(true)}
          >
            {subtitulos && <track kind="captions" src={subtitulos} srcLang="es" label="Español" default />}
          </video>
        )}

        {!mp4 && youtubeId && origen && (
          <iframe
            ref={iframeRef}
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?autoplay=${pausadoPorMovimiento ? 0 : 1}&mute=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&origin=${encodeURIComponent(origen)}`}
            title={titulo}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        )}

        {!hayVideo && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-dusk-700 to-dusk-900 p-6 text-center">
            <GriyoMascota estado="feliz" className="h-24 w-24" aria-hidden="true" />
            <p className="font-heading text-xl font-semibold text-white">Cecilia te saluda aquí</p>
            {process.env.NODE_ENV !== "production" && (
              <p className="max-w-xs text-sm text-dusk-100">
                Falta cargar el video: ver <code>video</code> en <code>src/lib/webinar.ts</code>.
              </p>
            )}
          </div>
        )}

        {hayVideo && (
          <>
            <span className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-2 rounded-full bg-black/55 px-3.5 py-1.5 text-sm font-semibold text-white backdrop-blur">
              <span className="h-2 w-2 animate-pulse rounded-full bg-gold-400" aria-hidden="true" />
              Mensaje de Cecilia
            </span>

            {sinSonido && (
              <button
                type="button"
                onClick={activarSonido}
                className="absolute inset-0 z-20 flex items-end justify-center bg-gradient-to-t from-black/55 via-transparent to-transparent p-5 focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-gold-400"
                aria-label="Escuchar el mensaje de Cecilia con sonido, desde el principio"
              >
                <span className="flex min-h-[56px] items-center gap-3 rounded-full bg-white px-6 text-lg font-bold text-ember-800 shadow-warm-lg transition hover:bg-sand-100 motion-safe:animate-breathe">
                  {pausadoPorMovimiento ? (
                    <PlayIcon className="h-6 w-6" aria-hidden="true" />
                  ) : (
                    <VolumeIcon className="h-6 w-6" aria-hidden="true" />
                  )}
                  {pausadoPorMovimiento ? "Ver el mensaje de Cecilia" : "Toca para escuchar a Cecilia"}
                </span>
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
