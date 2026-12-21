export const CLAVE_TAMANO_TEXTO = "grillo_tamano_texto";

export type TamanoTexto = "normal" | "grande" | "muy_grande";

export const TAMANOS_TEXTO: { id: TamanoTexto; etiqueta: string; porcentaje: number }[] = [
  { id: "normal", etiqueta: "Normal", porcentaje: 100 },
  { id: "grande", etiqueta: "Grande", porcentaje: 115 },
  { id: "muy_grande", etiqueta: "Muy grande", porcentaje: 130 },
];

export function leerTamanoTexto(): TamanoTexto {
  try {
    const v = window.localStorage.getItem(CLAVE_TAMANO_TEXTO);
    return TAMANOS_TEXTO.some((t) => t.id === v) ? (v as TamanoTexto) : "normal";
  } catch {
    return "normal";
  }
}

/** Escala todo el texto de la app (las medidas están en rem) y lo recuerda en este dispositivo. */
export function aplicarTamanoTexto(tamano: TamanoTexto, guardar = false): void {
  const t = TAMANOS_TEXTO.find((x) => x.id === tamano) ?? TAMANOS_TEXTO[0];
  document.documentElement.style.fontSize = t.porcentaje === 100 ? "" : `${t.porcentaje}%`;
  if (!guardar) return;
  try {
    window.localStorage.setItem(CLAVE_TAMANO_TEXTO, tamano);
  } catch {
    /* sin almacenamiento: vale solo mientras esté abierta la app */
  }
}
