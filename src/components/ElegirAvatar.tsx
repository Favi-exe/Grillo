"use client";

import { useState } from "react";
import AvatarFigura from "@/components/AvatarFigura";
import SelectorAvatar from "@/components/SelectorAvatar";
import { infoDeAvatar, type AvatarId } from "@/lib/avatares";

/** Tarjeta plegable "Cara y voz de Griyo": muestra la elegida y abre la galería. */
export default function ElegirAvatar({
  avatar,
  onElegir,
  titulo = "Cara y voz de Griyo",
  descripcion = "Elige con quién quiere conversar. Griyo, el grillo, sigue siendo quien acompaña.",
}: {
  avatar: AvatarId;
  onElegir: (id: AvatarId) => void | Promise<void>;
  titulo?: string;
  descripcion?: string;
}) {
  const [abierto, setAbierto] = useState(false);
  const info = infoDeAvatar(avatar);

  return (
    <section className="bg-white rounded-3xl shadow-warm-sm p-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <span className={`flex h-16 w-16 shrink-0 items-end justify-center overflow-hidden rounded-full ${info.halo}`}>
          <AvatarFigura id={avatar} className="h-14 w-14" />
        </span>
        <div className="min-w-[11rem] flex-1">
          <h2 className="font-heading text-lg font-semibold text-sand-900">{titulo}</h2>
          <p className="text-base text-sand-700">
            Ahora: <strong className="text-sand-900">{info.nombre}</strong> · {info.voz}
          </p>
        </div>
        {!abierto && (
          <button
            type="button"
            onClick={() => setAbierto(true)}
            className="min-h-[48px] shrink-0 rounded-2xl bg-ember-100 px-4 font-semibold text-ember-800 hover:bg-ember-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-ember-300"
          >
            Cambiar
          </button>
        )}
      </div>
      {abierto && (
        <div className="mt-4 rounded-3xl bg-sand-100 p-4">
          <p className="mb-3 text-center text-base text-sand-800">{descripcion}</p>
          <SelectorAvatar actual={avatar} onElegir={onElegir} onCerrar={() => setAbierto(false)} />
        </div>
      )}
    </section>
  );
}
