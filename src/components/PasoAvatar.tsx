"use client";

import SelectorAvatar from "@/components/SelectorAvatar";
import { AVATAR_POR_DEFECTO, type AvatarId } from "@/lib/avatares";

/** Paso del alta de la cuenta: elegir la cara y la voz con las que conversará Griyo. */
export default function PasoAvatar({
  titulo = "Elige con quién conversar",
  descripcion,
  onElegir,
  onOmitir,
}: {
  titulo?: string;
  descripcion: string;
  onElegir: (id: AvatarId) => void | Promise<void>;
  onOmitir?: () => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-center font-heading text-2xl font-semibold text-sand-900">{titulo}</h1>
      <p className="text-center text-sand-700">{descripcion}</p>
      <SelectorAvatar actual={AVATAR_POR_DEFECTO} onElegir={onElegir} alCrear />
      {onOmitir && (
        <button type="button" onClick={onOmitir} className="min-h-[48px] text-center text-base text-sand-700 underline">
          Elegir después (queda Griyo, el grillo)
        </button>
      )}
    </div>
  );
}
