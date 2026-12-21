"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import AvatarFigura from "@/components/AvatarFigura";
import { ChevronLeftIcon, ChevronRightIcon, VolumeIcon } from "@/components/icons";
import { AVATARES, type AvatarId } from "@/lib/avatares";

/**
 * Carrusel para elegir con qué cara y voz acompaña Griyo: se desliza hacia los
 * lados y cada avatar dice una frase de muestra (audio ya generado, no gasta
 * voz en cada vistazo). Recién al tocar el botón grande queda guardada.
 */
export default function SelectorAvatar({
  actual,
  onElegir,
  onCerrar,
  alCrear = false,
}: {
  actual: AvatarId;
  onElegir: (id: AvatarId) => void | Promise<void>;
  onCerrar?: () => void;
  /** En el alta de la cuenta el botón dice "Continuar con…" en vez de "Elegir a…". */
  alCrear?: boolean;
}) {
  const inicial = Math.max(0, AVATARES.findIndex((a) => a.id === actual));
  const [indice, setIndice] = useState(inicial);
  const [sonando, setSonando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const pistaRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const indiceRef = useRef(inicial);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  const escuchar = useCallback((i: number) => {
    audioRef.current?.pause();
    const audio = new Audio(AVATARES[i].audio);
    audioRef.current = audio;
    setSonando(true);
    audio.onended = () => setSonando(false);
    audio.onerror = () => setSonando(false);
    // Si el navegador no deja sonar sin un toque, queda el botón "Escuchar".
    audio.play().catch(() => setSonando(false));
  }, []);

  useEffect(() => {
    const pista = pistaRef.current;
    if (pista) pista.scrollTo({ left: pista.clientWidth * inicial, behavior: "auto" });
    return () => {
      audioRef.current?.pause();
      if (temporizador.current) clearTimeout(temporizador.current);
    };
    // Solo al montar: posiciona el carrusel en el avatar actual.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function alDesplazar() {
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => {
      const pista = pistaRef.current;
      if (!pista || pista.clientWidth === 0) return;
      const i = Math.min(AVATARES.length - 1, Math.max(0, Math.round(pista.scrollLeft / pista.clientWidth)));
      if (i === indiceRef.current) return;
      indiceRef.current = i;
      setIndice(i);
      escuchar(i);
    }, 140);
  }

  function ir(i: number) {
    const pista = pistaRef.current;
    if (!pista) return;
    const destino = Math.min(AVATARES.length - 1, Math.max(0, i));
    pista.scrollTo({ left: pista.clientWidth * destino, behavior: "smooth" });
  }

  function alTeclear(e: React.KeyboardEvent) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      ir(indiceRef.current + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      ir(indiceRef.current - 1);
    }
  }

  async function confirmar() {
    setGuardando(true);
    audioRef.current?.pause();
    await onElegir(AVATARES[indice].id);
    setGuardando(false);
    onCerrar?.();
  }

  const info = AVATARES[indice];
  const esActual = info.id === actual;
  const botonFlecha =
    "hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-sand-800 shadow-warm-sm hover:bg-sand-100 disabled:opacity-30 focus:outline-none focus-visible:ring-4 focus-visible:ring-ember-300";

  return (
    <div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => ir(indice - 1)} disabled={indice === 0} aria-label="Anterior" className={botonFlecha}>
          <ChevronLeftIcon className="h-6 w-6" />
        </button>

        <div
          ref={pistaRef}
          onScroll={alDesplazar}
          onKeyDown={alTeclear}
          tabIndex={0}
          role="group"
          aria-roledescription="carrusel"
          aria-label="Avatares y voces: desliza hacia los lados"
          className="flex min-w-0 flex-1 snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth rounded-3xl focus:outline-none focus-visible:ring-4 focus-visible:ring-ember-300 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {AVATARES.map((a, i) => (
            <div
              key={a.id}
              role="group"
              aria-roledescription="diapositiva"
              aria-label={`${i + 1} de ${AVATARES.length}: ${a.nombre}`}
              className="flex w-full shrink-0 snap-center flex-col items-center px-2 py-1"
            >
              <button
                type="button"
                onClick={() => {
                  ir(i);
                  escuchar(i);
                }}
                aria-label={`Escuchar a ${a.nombre}`}
                className={`flex h-44 w-44 items-end justify-center overflow-hidden rounded-full transition focus:outline-none focus-visible:ring-4 focus-visible:ring-ember-300 ${a.halo}`}
              >
                <AvatarFigura id={a.id} saludando={i === indice} className={a.id === "griyo" ? "mb-3 h-40 w-40" : "h-40 w-40"} />
              </button>
              <p className="mt-3 font-heading text-2xl font-semibold text-sand-900">{a.nombre}</p>
              <p className="text-base text-sand-700">{a.voz}</p>
              <div className="relative mt-4 w-full max-w-xs rounded-3xl bg-white p-4 text-center text-lg leading-snug text-sand-900 shadow-warm-sm">
                <span aria-hidden="true" className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 bg-white" />“{a.frase}”
              </div>
            </div>
          ))}
        </div>

        <button type="button" onClick={() => ir(indice + 1)} disabled={indice === AVATARES.length - 1} aria-label="Siguiente" className={botonFlecha}>
          <ChevronRightIcon className="h-6 w-6" />
        </button>
      </div>

      <div className="mt-4 flex items-center justify-center gap-2" role="tablist" aria-label="Elegir avatar">
        {AVATARES.map((a, i) => (
          <button
            key={a.id}
            type="button"
            role="tab"
            aria-selected={i === indice}
            aria-label={a.nombre}
            onClick={() => {
              ir(i);
              escuchar(i);
            }}
            className="flex h-6 w-6 items-center justify-center focus:outline-none focus-visible:ring-4 focus-visible:ring-ember-300 rounded-full"
          >
            <span className={`block rounded-full transition-all ${i === indice ? "h-3 w-6 bg-ember-600" : "h-2.5 w-2.5 bg-sand-400"}`} />
          </button>
        ))}
      </div>
      <p className="mt-1 text-center text-sm text-sand-600 sm:hidden">Desliza hacia los lados para conocer cada voz</p>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-3" aria-live="polite">
        <button
          type="button"
          onClick={() => escuchar(indice)}
          className="flex min-h-[52px] items-center gap-2 rounded-2xl border-2 border-sand-400 bg-white px-5 text-lg font-semibold text-sand-900 hover:border-ember-400 focus:outline-none focus-visible:ring-4 focus-visible:ring-ember-300"
        >
          <VolumeIcon className="h-5 w-5" />
          {sonando ? "Escuchando…" : "Escuchar"}
        </button>
        <button
          type="button"
          onClick={confirmar}
          disabled={guardando}
          className="min-h-[52px] rounded-2xl bg-ember-700 px-6 text-lg font-semibold text-white hover:bg-ember-800 disabled:opacity-60 focus:outline-none focus-visible:ring-4 focus-visible:ring-ember-300"
        >
          {guardando
            ? "Guardando..."
            : alCrear
              ? `Continuar con ${info.nombre}`
              : esActual
                ? `Seguir con ${info.nombre}`
                : `Elegir a ${info.nombre}`}
        </button>
      </div>
    </div>
  );
}
