"use client";

import { useEffect, useRef } from "react";
import { HeartIcon, PhoneIcon } from "@/components/icons";

// Aparece cuando la persona dijo algo de hacerse daño o de no querer vivir.
// Queda fija hasta que la cierre: no depende de que escuche o lea la
// respuesta de Griyo.
export default function TarjetaLineaAyuda({
  familiaAvisada,
  onCerrar,
}: {
  familiaAvisada: boolean;
  onCerrar: () => void;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  return (
    <div
      ref={ref}
      role="alert"
      className="w-full max-w-2xl mx-auto my-6 bg-white rounded-3xl shadow-warm-lg ring-4 ring-clay-400 p-5 sm:p-6 animate-pop-in"
    >
      <div className="flex items-start gap-3 mb-3">
        <HeartIcon className="w-8 h-8 shrink-0 text-clay-600" />
        <div>
          <h2 className="font-heading text-xl font-semibold text-sand-900">Hay ayuda para ti ahora</h2>
          <p className="text-lg text-sand-800 mt-1">
            {familiaAvisada
              ? "Ya le avisamos a tu familia para que te contacte pronto."
              : "Habla con alguien de confianza ahora mismo."}{" "}
            Si sientes que podrías hacerte daño, llama a la línea de prevención del suicidio. Es gratis y
            atienden a toda hora.
          </p>
        </div>
      </div>
      <a
        href="tel:*4141"
        className="w-full min-h-[60px] rounded-full bg-clay-600 hover:bg-clay-500 text-white text-xl font-semibold flex items-center justify-center gap-3 shadow-warm-sm"
      >
        <PhoneIcon className="w-6 h-6" />
        Llamar al *4141
      </a>
      <a
        href="tel:131"
        className="mt-3 w-full min-h-[52px] rounded-full border-2 border-clay-400 text-clay-600 text-lg font-semibold flex items-center justify-center gap-2"
      >
        Emergencia: llamar al 131
      </a>
      <button
        type="button"
        onClick={onCerrar}
        className="mt-3 w-full min-h-[48px] text-sand-700 text-lg underline underline-offset-4"
      >
        Cerrar
      </button>
    </div>
  );
}
