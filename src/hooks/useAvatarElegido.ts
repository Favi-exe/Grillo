"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchAbuelo, fetchFamiliar } from "@/lib/auth/fetchConAuth";
import { AVATAR_POR_DEFECTO, CLAVE_AVATAR, esAvatarId, type AvatarId } from "@/lib/avatares";

function leerLocal(): AvatarId | null {
  try {
    const v = window.localStorage.getItem(CLAVE_AVATAR);
    return esAvatarId(v) ? v : null;
  } catch {
    return null;
  }
}

/**
 * Avatar elegido: manda lo guardado en el servidor y, si la base todavía no
 * tiene la columna `avatar`, lo recordado en este dispositivo.
 * `quien` dice con qué sesión se guarda: la de la persona mayor o la de la familia.
 */
export function useAvatarElegido(guardadoEnServidor: string | null | undefined, quien: "abuelo" | "familiar") {
  const [avatar, setAvatar] = useState<AvatarId>(AVATAR_POR_DEFECTO);

  useEffect(() => {
    setAvatar(esAvatarId(guardadoEnServidor) ? guardadoEnServidor : (leerLocal() ?? AVATAR_POR_DEFECTO));
  }, [guardadoEnServidor]);

  const elegir = useCallback(
    async (nuevo: AvatarId) => {
      setAvatar(nuevo);
      try {
        window.localStorage.setItem(CLAVE_AVATAR, nuevo);
      } catch {
        /* sin almacenamiento: queda solo en memoria */
      }
      const enviar = quien === "abuelo" ? fetchAbuelo : fetchFamiliar;
      try {
        await enviar("/api/abuelos", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ avatar: nuevo }),
        });
      } catch {
        /* sin red: la elección igual queda en el dispositivo */
      }
    },
    [quien]
  );

  return { avatar, elegir };
}
