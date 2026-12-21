"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SeccionConfig } from "@/components/configuracion/MarcoConfiguracion";
import { ChevronRightIcon, LogOutIcon } from "@/components/icons";
import { aplicarTamanoTexto, leerTamanoTexto, TAMANOS_TEXTO, type TamanoTexto } from "@/lib/preferencias";

/** Tamaño del texto: vale para todo Griyo en este dispositivo. */
export function TamanoDelTexto() {
  const [tamano, setTamano] = useState<TamanoTexto>("normal");

  useEffect(() => setTamano(leerTamanoTexto()), []);

  function elegir(t: TamanoTexto) {
    setTamano(t);
    aplicarTamanoTexto(t, true);
  }

  return (
    <SeccionConfig titulo="Tamaño del texto" descripcion="Se aplica a toda la app en este dispositivo.">
      <div role="radiogroup" aria-label="Tamaño del texto" className="grid grid-cols-3 gap-2">
        {TAMANOS_TEXTO.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={tamano === t.id}
            onClick={() => elegir(t.id)}
            className={`min-h-[52px] rounded-2xl border-2 px-2 font-semibold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-ember-300 ${
              tamano === t.id
                ? "border-ember-600 bg-ember-100 text-ember-900"
                : "border-sand-300 bg-white text-sand-900 hover:border-ember-300"
            }`}
          >
            {t.etiqueta}
          </button>
        ))}
      </div>
      <p className="mt-3 rounded-2xl bg-sand-100 p-3 text-sand-800">
        Así se lee este texto de ejemplo: Griyo te acompaña cada día.
      </p>
    </SeccionConfig>
  );
}

/** Privacidad, términos y cerrar sesión: el cierre de toda configuración. */
export function CuentaYLegal({
  etiquetaSalir,
  onSalir,
}: {
  etiquetaSalir: string;
  onSalir: () => void | Promise<void>;
}) {
  const filaCls =
    "flex min-h-[52px] items-center justify-between rounded-2xl px-1 text-lg text-sand-900 hover:bg-sand-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-ember-300";
  return (
    <SeccionConfig titulo="Cuenta y privacidad">
      <div className="flex flex-col divide-y divide-sand-200">
        <Link href="/privacidad" className={filaCls}>
          Política de privacidad <ChevronRightIcon className="h-5 w-5 text-sand-600" />
        </Link>
        <Link href="/terminos" className={filaCls}>
          Términos de uso <ChevronRightIcon className="h-5 w-5 text-sand-600" />
        </Link>
        <button type="button" onClick={onSalir} className={`${filaCls} w-full text-left font-semibold text-clay-700`}>
          <span className="flex items-center gap-2">
            <LogOutIcon className="h-5 w-5" />
            {etiquetaSalir}
          </span>
        </button>
      </div>
      <p className="mt-3 text-center text-sm text-sand-600">Griyo es una IA de compañía; no es un servicio médico.</p>
    </SeccionConfig>
  );
}
