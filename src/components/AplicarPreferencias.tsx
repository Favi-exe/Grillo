"use client";

import { useEffect } from "react";
import { aplicarTamanoTexto, leerTamanoTexto } from "@/lib/preferencias";

/** Aplica al abrir la app las preferencias de este dispositivo (por ahora, el tamaño del texto). */
export default function AplicarPreferencias() {
  useEffect(() => {
    aplicarTamanoTexto(leerTamanoTexto());
  }, []);
  return null;
}
